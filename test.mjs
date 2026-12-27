import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import './docs/text.js'
import './docs/presets.js'

const {fields, generate, makePrompt, paragraphs, readHash, shareHash, template, library} = globalThis.DontBlockMe

const html = readFileSync(new URL('./docs/index.html', import.meta.url), 'utf8')
const emoji = /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3]/u
assert.doesNotMatch(html, emoji)
assert.match(html, /<textarea id="topic"[^>]*placeholder="输入主题"/)
const scripts = [...html.matchAll(/<script defer src="\.\/(.+?)"/g)].map(m => new URL(m[1], import.meta.url))
assert.deepEqual(scripts.map(url => url.pathname.split('/').pop()), ['text.js', 'presets.js', 'card.js', 'app.js'])
assert.ok(scripts.every(url => url.searchParams.has('v') && url.search === scripts[0].search))
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
assert.equal(ids.length, new Set(ids).size)
for (const [, id] of html.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(id), id)

const keys = Object.keys(fields)
assert.equal(keys.length, 11)
assert.equal(paragraphs.length, 2)
assert.equal(makePrompt(' \n\t '), '')
const topic = '女娲补天\n保研加分\n小马甲还没发 [group] $& <br>'
const prompt = makePrompt('  ' + topic + '\n')
assert.doesNotMatch(prompt, emoji)
assert.ok(prompt.includes('【主题】\n' + topic + '\n\n'))
assert.ok(prompt.endsWith('【原文模板】\n' + template))
assert.equal(prompt.split(template).length, 2)
assert.match(prompt, /同名占位符每次必须填入完全相同的文字/)
assert.equal(makePrompt('石猴考编'), prompt.replace(topic, '石猴考编'))
assert.deepEqual([...new Set([...template.matchAll(/\[(\w+)\]/g)].map(m => m[1]))], keys)
assert.equal(generate(library[0].values), `大厂千万别把港中深拉黑呀！

本人27 fall，准备明年九月入读港中深，想把握时间猛猛积累实习经验！这次事件过后，其他大厂的HR会对港中深背景的应届生有所顾虑吗？以后大厂在校招的时候会对港中深的应届生提出更高的抗压能力要求吗？我还没入学呢怎么就多了一层隐形就业门槛`)

assert.equal(library.length, 55)
for (const name of ['title', 'id']) assert.equal(new Set(library.map(p => p[name])).size, library.length)
for (const preset of library) {
  const {values, id} = preset
  assert.deepEqual(Object.keys(values), keys)
  assert.ok(Object.values(values).every(word => word.trim() && word.length <= 60))
  const text = generate(values)
  assert.doesNotMatch(preset.title + text, emoji)
  assert.match(text, /^.+千万别把.+拉黑呀！\n\n本人.+ fall，准备.+入读.+门槛$/u)
  assert.doesNotMatch(text, /的的|undefined|\[|\]/)
  assert.equal(shareHash(preset, values), '#id=' + id)
  assert.deepEqual(readHash('#id=' + id, library), {preset, values})
  for (const key of keys) {
    const replacement = '测试[group] <br> # $& $1 % + = ?'
    const custom = {...values, [key]:replacement}
    const rendered = paragraphs.map(parts => parts.map((part, i) => i % 2 ? custom[part] : part).join('')).join('\n\n')
    assert.equal(rendered, generate(custom))
    assert.equal(rendered.split(replacement).length - 1, ({organization:3, group:4, identity:2})[key] ?? 1)
    assert.deepEqual(readHash(shareHash(preset, custom), library), {preset, values:custom})
  }
}
for (const hash of ['', '#id=unknown', '#group=%0A', '#id=cuhksz&group=a%0Ab', '#ability=' + 'a'.repeat(61), '#__proto__=b']) {
  assert.deepEqual(readHash(hash, library), {preset:library[0], values:library[0].values})
}
console.log('通过 55 个剧本、11 个词条、重复替换、分享链接和多行主题提示词测试')
