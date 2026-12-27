import {fields, generate, makePrompt, paragraphs, readHash, shareHash} from './text.js'
import {library} from './presets.js'
import {makeCard} from './card.js'

const $ = selector => document.querySelector(selector)
const article = $('article')
const query = $('#query')
const picker = $('#picker')
const editor = $('#editor')
const form = $('#editor form')
const compact = matchMedia('(max-width: 880px)')
const pageSize = 6
const drafts = new Map()
let {preset, values} = readHash(location.hash, library)
let page = 0
let deck = []
let feedback
let editing

function notify(message = '') {
  clearTimeout(feedback)
  $('#status').textContent = message
  if (message) feedback = setTimeout(() => notify(), 2200)
}

function randomIndex(items) {
  return Math.floor(Math.random() * items.length)
}

// Keep the campus scene at the top of every unfiltered page.
function renderMenu() {
  const term = query.value.trim().toLowerCase()
  const results = term
    ? library.filter(p => (p.title + generate(p.values)).toLowerCase().includes(term))
    : library.slice(1)
  const pages = Math.max(1, Math.ceil(results.length / pageSize))
  page = (page + pages) % pages
  const visible = results.slice(page * pageSize, (page + 1) * pageSize)
  if (!term) visible.unshift(library[0])
  const options = $('#options')
  options.replaceChildren()
  for (const item of visible) {
    const button = document.createElement('button')
    button.className = 'choice'
    button.setAttribute('aria-pressed', item === preset)
    const icon = document.createElement('span')
    icon.textContent = item.icon
    icon.setAttribute('aria-hidden', 'true')
    button.append(icon, item.title)
    if (item === library[0]) {
      const badge = document.createElement('small')
      badge.textContent = '经典'
      button.append(badge)
    }
    button.onclick = () => {
      select(item)
      const target = compact.matches ? picker : $('.choice[aria-pressed=true]')
      target?.focus({preventScroll:true})
    }
    options.append(button)
  }
  if (!visible.length) {
    const empty = document.createElement('p')
    empty.className = 'empty'
    empty.textContent = '没搜到，换个词试试'
    options.append(empty)
  }
  $('#page').textContent = (page + 1) + ' / ' + pages
  $('#prev').disabled = $('#next').disabled = pages === 1
}

function renderArticle() {
  notify()
  const changed = Object.keys(fields).some(key => values[key] !== preset.values[key])
  $('#reset').hidden = !changed
  if (changed) drafts.set(preset, values)
  else drafts.delete(preset)
  $('#picker span').textContent = preset.icon + ' ' + preset.title
  article.replaceChildren()
  paragraphs.forEach((parts, i) => {
    const line = document.createElement(i ? 'p' : 'h3')
    parts.forEach((part, index) => {
      if (index % 2 === 0) return line.append(part)
      // Inline spans wrap naturally even for phrases longer than a line.
      const slot = document.createElement('span')
      slot.className = values[part].length < 9 ? 'slot short' : 'slot'
      slot.setAttribute('role', 'button')
      slot.setAttribute('aria-haspopup', 'dialog')
      slot.tabIndex = 0
      slot.dataset.key = part
      slot.textContent = values[part]
      slot.title = '修改「' + fields[part] + '」'
      slot.onclick = () => edit(part)
      slot.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          edit(part)
        }
      }
      line.append(slot)
    })
    article.append(line)
  })
  const count = Array.from(generate(values).replace(/\s/g, '')).length
  $('#count').textContent = '共 ' + count + ' 字'
  article.classList.remove('fresh')
  void article.offsetWidth
  article.classList.add('fresh')
}

function toggleSearch(open) {
  $('#filter').hidden = !open
  $('#search').hidden = $('.library-bar h2').hidden = open
  $('#search').setAttribute('aria-expanded', open)
  if (open) query.focus()
  else {
    query.value = ''
    page = Math.max(0, Math.floor((library.indexOf(preset) - 1) / pageSize))
    renderMenu()
  }
}

function toggleMenu(open) {
  $('aside').classList.toggle('open', open)
  picker.setAttribute('aria-expanded', open)
  if (!open) toggleSearch(false)
}

function select(item) {
  preset = item
  values = drafts.get(preset) ?? preset.values
  toggleMenu(false)
  renderArticle()
}

$('#total').textContent = library.length
$('#search').onclick = () => toggleSearch(true)
$('#cancel-search').onclick = () => {
  toggleSearch(false)
  $('#search').focus()
}
picker.onclick = () => toggleMenu(!$('aside').classList.contains('open'))
compact.onchange = () => toggleMenu(false)
query.oninput = () => { page = 0; renderMenu() }
$('#prev').onclick = () => { page--; renderMenu() }
$('#next').onclick = () => { page++; renderMenu() }
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || $('dialog[open]')) return
  if ($('aside').classList.contains('open')) {
    toggleMenu(false)
    picker.focus()
  } else if (!$('#filter').hidden) $('#cancel-search').click()
})

$('#random').onclick = () => {
  deck = deck.filter(p => p !== preset)
  if (!deck.length) deck = library.filter(p => p !== preset)
  const [next] = deck.splice(randomIndex(deck), 1)
  select(next)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('#random svg').animate([{transform:'rotate(-160deg)'}, {transform:'rotate(0)'}], 280)
  }
}
$('#reset').onclick = () => {
  values = preset.values
  renderArticle()
  $('#custom').focus({preventScroll:true})
}

function suggest() {
  const other = [...new Set(library.map(p => p.values[editing]))].filter(word => word !== values[editing])
  const ideas = $('#suggestions')
  ideas.replaceChildren()
  for (let i = 0; i < 4 && other.length; i++) {
    const [word] = other.splice(randomIndex(other), 1)
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = word
    button.onclick = () => {
      const input = form.elements.namedItem(editing)
      input.value = word
      input.setCustomValidity('')
      input.focus()
    }
    ideas.append(button)
  }
}
$('#more').onclick = suggest

function edit(key) {
  editing = key
  $('#editor-title').textContent = key ? '修改词语' : '自定义填写'
  $('#ideas').hidden = !key
  $('#restore').textContent = key ? '恢复原词' : '恢复剧本'
  const inputs = $('#inputs')
  inputs.replaceChildren()
  for (const field of key ? [key] : Object.keys(fields)) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.name = field
    input.value = values[field]
    input.placeholder = preset.values[field]
    input.maxLength = 60
    input.required = true
    input.autocomplete = 'off'
    input.oninput = () => input.setCustomValidity(input.value.trim() ? '' : '请填写词语')
    label.append(fields[field], input)
    inputs.append(label)
  }
  if (key) suggest()
  editor.showModal()
  $('#editor .scroll').scrollTop = 0
  if (key) $('input[name]').select()
}

$('#custom').onclick = () => edit(null)
$('#restore').onclick = () => {
  for (const input of form.querySelectorAll('input')) {
    input.value = preset.values[input.name]
    input.setCustomValidity('')
  }
}
form.onsubmit = event => {
  event.preventDefault()
  const next = {...values}
  for (const [key, value] of new FormData(form)) next[key] = value.trim()
  editor.close()
  values = next
  renderArticle()
  if (editing) document.querySelector('[data-key="' + editing + '"]').focus({preventScroll:true})
}
for (const button of document.querySelectorAll('.close')) {
  button.onclick = () => button.closest('dialog').close()
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text)
    notify(message)
  } catch {
    const area = $('#manual textarea')
    area.value = text
    $('#manual').showModal()
    area.select()
    let copied = false
    try { copied = document.execCommand('copy') } catch {}
    if (copied) {
      $('#manual').close()
      notify(message)
    }
  }
}
$('#copy').onclick = () => copy(generate(values), '文案已复制')

const topic = $('#topic')
const promptText = $('#prompt-text')
const togglePrompt = $('#toggle-prompt')

function updatePrompt() {
  const prompt = makePrompt(topic.value)
  topic.setCustomValidity(prompt ? '' : '请先输入想反串的主题')
  promptText.textContent = prompt || '输入主题后，这里会显示完整提示词。'
}
topic.oninput = updatePrompt
togglePrompt.onclick = () => {
  updatePrompt()
  promptText.hidden = !promptText.hidden
  togglePrompt.setAttribute('aria-expanded', !promptText.hidden)
  togglePrompt.querySelector('span').textContent = promptText.hidden ? '查看提示词' : '收起提示词'
}
$('#prompt').onsubmit = event => {
  event.preventDefault()
  updatePrompt()
  if (topic.reportValidity()) copy(promptText.textContent, '提示词已复制，粘贴给你的 AI 就好')
}
updatePrompt()

$('#link').onclick = () => {
  const url = new URL(location.href)
  url.hash = shareHash(preset, values)
  copy(url.href, '分享链接已复制')
}
window.addEventListener('hashchange', () => {
  const shared = readHash(location.hash, library)
  preset = shared.preset
  values = shared.values
  toggleMenu(false)
  renderArticle()
})

const picture = $('#picture-dialog')
$('#save').onclick = async () => {
  try {
    const source = values
    const image = await makeCard(source)
    if (source !== values || $('dialog[open]')) return
    $('#output').src = $('#download').href = image
    picture.showModal()
    $('#picture-dialog .scroll').scrollTop = 0
  } catch {
    notify('图片生成失败，请先复制文案')
  }
}
picture.onclose = () => {
  $('#output').removeAttribute('src')
  $('#download').removeAttribute('href')
}

toggleMenu(false)
renderArticle()
