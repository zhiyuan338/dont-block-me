'use strict'

globalThis.DontBlockMe.makeCard = (() => {
  const {paragraphs} = globalThis.DontBlockMe
  // A file:// SVG drawn from disk makes the canvas unreadable. Use the inline artwork.
  const mascot = new Image()
  const svg = new XMLSerializer().serializeToString(document.querySelector('.ice'))
  mascot.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  document.querySelector('link[rel="icon"]').href = mascot.src
  const font = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
  const ink = '#182f52'
  const blue = '#1064e8'

  async function makeCard(values) {
    await mascot.decode()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const segmenter = new Intl.Segmenter('zh', {granularity:'grapheme'})
    const glyphs = []
    let y = 0
    for (const [line, parts] of paragraphs.entries()) {
      const type = (line ? '500 30px ' : '800 39px ') + font
      const leading = line ? 52 : 60
      ctx.font = type
      let x = 66
      y += line ? 73 : 111
      for (const [i, part] of parts.entries()) {
        const text = i % 2 ? values[part] : part
        const color = i % 2 ? blue : ink
        for (const {segment} of segmenter.segment(text)) {
          const width = ctx.measureText(segment).width
          if (x + width > 890 || (x + width > 852 && !/^[，。！？、：）」』]/.test(segment))) {
            x = 66
            y += leading
          }
          if (x === 66 && segment === ' ') continue
          glyphs.push({segment, x, y, type, color})
          x += width
        }
      }
    }
    const height = Math.ceil(y + 166)
    const scale = Math.min(2, 8000 / height)
    canvas.width = Math.round(960 * scale)
    canvas.height = Math.round(height * scale)
    ctx.scale(scale, scale)
    ctx.fillStyle = '#c8ebff'
    ctx.fillRect(0, 0, 960, height)
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = ink
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(24, 24, 912, height - 48, 22)
    ctx.fill()
    ctx.stroke()
    for (const g of glyphs) {
      ctx.fillStyle = g.color
      ctx.font = g.type
      ctx.fillText(g.segment, g.x, g.y)
    }
    ctx.strokeStyle = '#c8ddf2'
    ctx.setLineDash([8, 6])
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(66, y + 41)
    ctx.lineTo(894, y + 41)
    ctx.stroke()
    ctx.drawImage(mascot, 63, y + 54, 84, 76)
    ctx.font = '700 24px ' + font
    ctx.fillStyle = ink
    ctx.fillText('千万别把我拉黑呀！', 162, y + 99)
    ctx.fillStyle = '#51698a'
    ctx.font = '22px ' + font
    ctx.textAlign = 'right'
    ctx.fillText('定型文生成器 · 纯属玩梗', 894, y + 99)
    const image = canvas.toDataURL('image/png')
    if (!image.startsWith('data:image/png')) throw new Error('图片过大')
    return image
  }

  return makeCard
})()
