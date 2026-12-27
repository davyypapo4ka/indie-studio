const panel = document.querySelector('#request')
const ru = document.documentElement.lang === 'ru'
const button = panel.querySelector('button')
const fields = [...panel.querySelectorAll('input,textarea')]
const error = panel.querySelector('[role=alert]')
const task = panel.querySelector('textarea')
function validate() {
  error.textContent = ''
  for (const field of fields) {
    field.setCustomValidity('')
    if (!field.required && !field.value.trim()) continue
    if (field === task && field.value.trim().length < 12)
      field.setCustomValidity(
        ru ? 'Опишите задачу минимум в 12 символах.' : 'Describe your goal in at least 12 characters.',
      )
    if (field.name === 'name' && !field.value.trim())
      field.setCustomValidity(ru ? 'Укажите имя.' : 'Enter your name.')
    if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(field.value))
      field.setCustomValidity(ru ? 'Проверьте адрес почты.' : 'Check your email address.')
  }
  return fields.every((field) => field.reportValidity())
}
panel.oninput = (e) => {
  e.target.setCustomValidity('')
  if (e.target.name === 'kind') task.placeholder = e.target.dataset.tip
  error.textContent = ''
}
export function enable(send) {
  if (panel.matches('form')) {
    panel.onsubmit = async (event) => {
      event.preventDefault()
      if (!validate() || button.disabled) return
      button.disabled = true
      try {
        await send(Object.fromEntries(new FormData(panel)))
        panel.reset()
        panel.hidden = true
        const done = document.querySelector('#received')
        done.hidden = false
        done.focus()
      } catch (e) {
        error.textContent = e.message
      } finally {
        button.disabled = false
      }
    }
  } else {
    button.onclick = () => {
      if (!validate()) return
      const lines = [
        document.title,
        panel.querySelector('legend').textContent,
        panel.querySelector(':checked').nextElementSibling.textContent,
      ]
      for (const field of panel.querySelectorAll('.line')) {
        const value = field.querySelector('input,textarea').value.trim()
        if (value) lines.push('', field.firstElementChild.firstChild.textContent.trim(), value)
      }
      const url = URL.createObjectURL(
        new Blob(['\uFEFF', lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }),
      )
      const link = document.createElement('a')
      link.href = url
      link.download = ru ? 'Бриф.txt' : 'Project-brief.txt'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    }
  }
  button.disabled = false
}
if (!panel.matches('form')) enable()
