import Joi from 'joi';

export function validate(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const details = error.details.map(d => d.message);
      return res.status(400).json({ error: 'Ошибка валидации', details });
    }
    next();
  };
}

// Схемы валидации
export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  displayName: Joi.string().min(2).max(50).required()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const scheduleSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  teachers: Joi.array().items(Joi.object({
    fullName: Joi.string().required()
  })).min(1).required(),
  subjects: Joi.array().items(Joi.object({
    name: Joi.string().required()
  })).min(1).required(),
  classes: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    shift: Joi.number().valid(1, 2).required()
  })).min(1).required(),
  assignments: Joi.array().items(Joi.object({
    teacherId: Joi.string().required(),
    classId: Joi.string().required(),
    subjectId: Joi.string().required(),
    lessonsWeek: Joi.number().min(1).max(20).required(),
    isSubgroup: Joi.boolean().required()
  })).min(1).required(),
  timeslots: Joi.array().items(Joi.object({
    lessonNum: Joi.number().min(1).required(),
    shift: Joi.number().valid(1, 2).required(),
    startTime: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    endTime: Joi.string().pattern(/^\d{2}:\d{2}$/).required()
  })).min(1).required(),
  methodDays: Joi.object().pattern(
    Joi.string(),
    Joi.array().items(Joi.number().min(1).max(6))
  ).required(),
  workDays: Joi.number().valid(5, 6).required()
});
