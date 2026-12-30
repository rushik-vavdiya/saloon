import { Link } from "react-router-dom";

const variants = {
  primary: "bg-accent text-onaccent hover:bg-accent-dark",
  secondary: "border border-ink/20 bg-transparent text-ink hover:border-accent hover:text-accent",
  light: "bg-accent text-onaccent hover:bg-accent-dark",
  outlineLight: "border border-white/35 bg-transparent text-white hover:border-white hover:bg-white/10",
};

const Button = ({ children, to, href, variant = "primary", className = "", type = "button", ...props }) => {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold whitespace-nowrap transition duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
