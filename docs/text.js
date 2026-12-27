'use strict'

globalThis.DontBlockMe = (() => {
  const fields = {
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

  const template = `[organization]千万别把[group]拉黑呀！

本人[entry_year] fall，准备[time]入读[group]，想把握时间猛猛积累[experience]经验！这次事件过后，其他[organization]的[decision_maker]会对[group]背景的[identity]有所顾虑吗？以后[organization]在[selection_process]的时候会对[group]的[identity]提出更高的[ability]要求吗？我还没[entry_action]呢怎么就多了一层隐形[goal]门槛`

  const paragraphs = template.split('\n\n').map(line => line.split(/\[(\w+)\]/g))

  function generate(values) {
    return template.replace(/\[(\w+)\]/g, (_, key) => values[key])
  }

  function makePrompt(topic) {
    const subject = topic.trim()
    if (!subject) return ''
    return `请围绕以下主题，严格按文末模板写一篇中文反串文。

【主题】
${subject}

【写法】
用第一人称一本正经地求助。出了这么大的事，主角最担心的却是自己还没入场就少了好处。挑一个圈内人一看就懂的细节，写进想积累的经验或突然提高的要求里，最后落到主角那点小算盘上。让读者自己看出反讽。
即使主题和学校无关，也要保留“入读”，可以虚构一所符合主题的学校。填词要能接上前后文，避免重复“经验”“要求”“门槛”等固定词。

【格式】
只替换模板中 11 种方括号占位符，填完所有位置，去掉方括号和字段名。同名占位符每次必须填入完全相同的文字，尤其是 [organization]、[group] 和 [identity]。
其余文字、标点、空格和换行逐字保留。第一句独占一行，空一行后写完整的第二段，段内不换行。年份后保留一个半角空格和小写 fall，最后两个字必须是“门槛”，后面不加任何字符。
输出前对照模板逐字检查。只输出填好的两段纯文本，不加标题、解释、引号、表情符号或 Markdown。

【原文模板】
${template}`
  }

  // Only include overrides. The fragment stays in the browser when loading Pages.
  function shareHash(preset, values) {
    const params = new URLSearchParams({id: preset.id})
    for (const key of Object.keys(fields)) {
      if (values[key] !== preset.values[key]) params.set(key, values[key])
    }
    return '#' + params
  }

  function readHash(hash, library) {
    const params = new URLSearchParams(hash.slice(1))
    const preset = library.find(p => p.id === params.get('id')) ?? library[0]
    const values = {...preset.values}
    for (const key of Object.keys(fields)) {
      const text = params.get(key)?.trim()
      if (text && text.length <= 60 && !/[\p{Cc}\u2028\u2029]/u.test(text)) values[key] = text
    }
    return {preset, values}
  }

  return {fields, template, paragraphs, generate, makePrompt, shareHash, readHash}
})()
