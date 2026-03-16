exports.isAuthenticated = (req, res, next) => {
  if (req.session.user) return next();
  req.flash('error', 'Please log in to access this page.');
  res.redirect('/login');
};

exports.isGuest = (req, res, next) => {
  if (!req.session.user) return next();
  res.redirect('/dashboard');
};
