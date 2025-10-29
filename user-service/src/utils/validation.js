import joi from 'joi';

export const validateUserRegistration = (data) => {
  const schema = joi.object({
    username: joi.string().alphanum().min(3).max(50).required(),
    email: joi.string().email().required(),
    password: joi.string().min(6).required()
  });
  return schema.validate(data);
};

export const validateUserLogin = (data) => {
  const schema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(6).required()
  });
  return schema.validate(data);
};