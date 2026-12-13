export const validar = (esquemas) => (req, res, next) => {
  try {
    if (esquemas.params) {
      req.params = esquemas.params.parse(req.params);
    }
    if (esquemas.query) {
      req.query = esquemas.query.parse(req.query);
    }
    if (esquemas.body) {
      req.body = esquemas.body.parse(req.body);
    }
    next();
  } catch (err) {
    next(err);
  }
};
