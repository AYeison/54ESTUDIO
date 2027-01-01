(() => {
  'use strict'

  const shell = document.querySelector('[data-course]')
  if (!shell) return

  const lessons = [...shell.querySelectorAll('[data-lesson]')]
  const links = [...shell.querySelectorAll('[data-lesson-link]')]
  const progress = shell.querySelector('[data-progress]')
  const progressBar = shell.querySelector('[data-progress-bar]')
  const progressText = shell.querySelector('[data-progress-text]')
  const completion = shell.querySelector('[data-course-completion]')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const completed = new Set()
  let current = 0

  function updateProgress() {
    const count = completed.size
    progress.setAttribute('aria-valuenow', String(count))
    progress.setAttribute('aria-valuemax', String(lessons.length))
    progressBar.style.width = `${(count / lessons.length) * 100}%`
    progressText.textContent = `${count} de ${lessons.length} lecciones completadas`
    links.forEach((link, index) => {
      link.parentElement.classList.toggle('is-complete', completed.has(index))
    })
  }

  function activateLesson(index, shouldScroll = true, updateHash = true) {
    current = Math.max(0, Math.min(index, lessons.length - 1))
    lessons.forEach((lesson, lessonIndex) => {
      lesson.hidden = lessonIndex !== current
    })
    links.forEach((link, linkIndex) => {
      if (linkIndex === current) link.setAttribute('aria-current', 'step')
      else link.removeAttribute('aria-current')
    })
    const previous = lessons[current].querySelector('[data-lesson-prev]')
    const next = lessons[current].querySelector('[data-lesson-next]')
    if (previous) previous.disabled = current === 0
    if (next) next.disabled = current === lessons.length - 1
    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#${lessons[current].id}`)
    }
    if (shouldScroll) {
      lessons[current].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    }
  }

  shell.querySelectorAll('.js-only').forEach((element) => {
    element.hidden = false
  })

  const hashIndex = lessons.findIndex((lesson) => `#${lesson.id}` === window.location.hash)
  activateLesson(hashIndex >= 0 ? hashIndex : 0, false, false)
  updateProgress()

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      event.preventDefault()
      activateLesson(index)
    })
  })

  const start = document.querySelector('[data-start-course]')
  if (start) {
    start.addEventListener('click', (event) => {
      event.preventDefault()
      activateLesson(0)
    })
  }

  shell.addEventListener('click', (event) => {
    const lesson = event.target.closest('[data-lesson]')
    if (!lesson) return
    const index = Number(lesson.dataset.lesson)
    if (event.target.closest('[data-lesson-prev]')) activateLesson(index - 1)
    if (event.target.closest('[data-lesson-next]')) activateLesson(index + 1)
    if (event.target.closest('[data-complete-lesson]')) {
      completed.add(index)
      updateProgress()
      completion.textContent = index === lessons.length - 1
        ? '¡Recorrido completado! Ya conoces el plan y puedes resolver tus dudas.'
        : `Lección ${index + 1} completada. Continúa con la siguiente.`
      if (index < lessons.length - 1) activateLesson(index + 1)
    }
  })

  const form = document.getElementById('knowledge-check')
  if (form) {
    const summary = form.querySelector('#quiz-feedback')
    const questions = [
      { name: 'delivery', correct: '5', explanation: 'La entrega está definida en 5 días hábiles.' },
      { name: 'include', correct: 'deunapp', explanation: 'El pago único incluye 1 mes gratis de Deunapp.' },
      { name: 'web', correct: 'no', explanation: 'Este paquete funciona solo con WhatsApp; no requiere una web.' }
    ]

    form.addEventListener('submit', (event) => {
      event.preventDefault()
      let score = 0
      let unanswered = 0
      let firstInvalid = null

      questions.forEach((question) => {
        const selected = form.querySelector(`input[name="${question.name}"]:checked`)
        const feedback = form.querySelector(`[data-quiz-feedback="${question.name}"]`)
        feedback.className = 'quiz-answer-feedback'
        if (!selected) {
          unanswered += 1
          feedback.textContent = 'Selecciona una opción.'
          feedback.classList.add('is-pending')
          if (!firstInvalid) firstInvalid = form.querySelector(`input[name="${question.name}"]`)
          return
        }
        const correct = selected.value === question.correct
        if (correct) score += 1
        feedback.textContent = `${correct ? 'Correcto' : 'Revisa'}. ${question.explanation}`
        feedback.classList.add(correct ? 'is-correct' : 'is-incorrect')
      })

      summary.className = 'quiz-feedback'
      if (unanswered) {
        summary.textContent = `Aún faltan ${unanswered} ${unanswered === 1 ? 'pregunta' : 'preguntas'} por responder.`
        summary.classList.add('is-incorrect')
        if (firstInvalid) firstInvalid.focus()
        return
      }

      if (score === questions.length) {
        summary.textContent = '¡Excelente! Acertaste las 3 respuestas. Ya puedes avanzar con seguridad.'
        summary.classList.add('is-correct')
      } else {
        summary.textContent = `Has acertado ${score} de ${questions.length}. Revisa las respuestas señaladas y vuelve a intentarlo.`
        summary.classList.add('is-incorrect')
      }
    })

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        summary.textContent = ''
        summary.className = 'quiz-feedback'
        form.querySelectorAll('[data-quiz-feedback]').forEach((feedback) => {
          feedback.textContent = ''
          feedback.className = 'quiz-answer-feedback'
        })
      }, 0)
    })
  }
})()
