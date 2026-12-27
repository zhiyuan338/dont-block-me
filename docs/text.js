export const fields = {
  organization: '谁要拉黑你',
  group: '入读哪里',
  entry_year: '哪年 fall',
  time: '什么时候入读',
  experience: '积累什么经验',
  decision_maker: '谁来拍板',
  identity: '你的身份',
  selection_process: '怎么选人',
  ability: '要求提高的能力',
  entry_action: '还没来得及做的事',
  goal: '你的终极目标'
}

export const template = `[organization]千万别把[group]拉黑呀！

本人[entry_year] fall，准备[time]入读[group]，想把握时间猛猛积累[experience]经验！这次事件过后，其他[organization]的[decision_maker]会对[group]背景的[identity]有所顾虑吗？以后[organization]在[selection_process]的时候会对[group]的[identity]提出更高的[ability]要求吗？我还没[entry_action]呢怎么就多了一层隐形[goal]门槛🥶🥶🥶`

export const paragraphs = template.split('\n\n').map(line => line.split(/\[(\w+)\]/g))

export function generate(values) {
  return template.replace(/\[(\w+)\]/g, (_, key) => values[key])
}

// Only include overrides. The fragment stays in the browser when loading Pages.
export function shareHash(preset, values) {
  const params = new URLSearchParams({id: preset.id})
  for (const key of Object.keys(fields)) {
    if (values[key] !== preset.values[key]) params.set(key, values[key])
  }
  return '#' + params
}

export function readHash(hash, library) {
  const params = new URLSearchParams(hash.slice(1))
  const preset = library.find(p => p.id === params.get('id')) ?? library[0]
  const values = {...preset.values}
  for (const key of Object.keys(fields)) {
    const text = params.get(key)?.trim()
    if (text && text.length <= 60 && !/[\p{Cc}\u2028\u2029]/u.test(text)) values[key] = text
  }
  return {preset, values}
}
