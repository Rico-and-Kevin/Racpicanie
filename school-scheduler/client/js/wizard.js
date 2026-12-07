// Состояние мастера
const wizardState = {
  currentStep: 1,
  totalSteps: 6,
  data: {
    title: '',
    workDays: 5,
    teachers: [],
    subjects: [],
    methodDays: {},
    classes: [],
    assignments: [],
    timeslots: []
  }
};

// Навигация по шагам
function goToStep(step) {
  if (step < 1 || step > wizardState.totalSteps) return;

  // Валидация текущего шага перед переходом
  if (step > wizardState.currentStep && !validateStep(wizardState.currentStep)) {
    return;
  }

  wizardState.currentStep = step;

  // Обновляем UI
  document.querySelectorAll('.wizard-step').forEach(el => {
    el.classList.remove('active');
  });
  document.querySelector(`.wizard-step[data-step="${step}"]`).classList.add('active');

  document.querySelectorAll('.progress-step').forEach(el => {
    const s = parseInt(el.dataset.step);
    el.classList.remove('active', 'completed');
    if (s === step) el.classList.add('active');
    else if (s < step) el.classList.add('completed');
  });

  // Кнопки навигации
  document.getElementById('prevBtn').style.display = step > 1 ? 'block' : 'none';
  document.getElementById('nextBtn').style.display = step < wizardState.totalSteps ? 'block' : 'none';

  // Инициализация шага
  if (typeof window[`initStep${step}`] === 'function') {
    window[`initStep${step}`]();
  }
}

function validateStep(step) {
  switch (step) {
    case 1:
      return validateStep1();
    case 2:
      return validateStep2();
    case 3:
      return validateStep3();
    case 4:
      return validateStep4();
    case 5:
      return validateStep5();
    default:
      return true;
  }
}

document.getElementById('nextBtn')?.addEventListener('click', () => {
  goToStep(wizardState.currentStep + 1);
});

document.getElementById('prevBtn')?.addEventListener('click', () => {
  goToStep(wizardState.currentStep - 1);
});

// Инициализация
async function initWizard() {
  const user = await checkAuth();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  // Загрузка стандартных предметов
  const defaultSubjects = [
    'Математика', 'Русский язык', 'Литература', 'История',
    'Английский язык', 'Физика', 'Химия', 'Биология',
    'География', 'Информатика', 'Технология', 'Физкультура',
    'Музыка', 'ИЗО', 'ОБЖ'
  ];
  wizardState.data.subjects = [...defaultSubjects];
  initStep1();
}

initWizard();
