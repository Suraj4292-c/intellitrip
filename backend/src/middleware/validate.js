/** Wraps a Zod schema as Express middleware, validating req.body/query/params. */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const parsed = schema.parse(req[source]);
    req[source] = parsed;
    next();
  };
}

module.exports = validate;
