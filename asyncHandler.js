// Wraps an async route/middleware handler and forwards any thrown error to next()
const asyncHandler = (fn) => {
    return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = asyncHandler;
