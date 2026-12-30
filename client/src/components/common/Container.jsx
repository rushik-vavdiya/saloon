const Container = ({ children, className = "" }) => (
  <div className={`mx-auto w-full max-w-[1600px] px-5 sm:px-8 ${className}`}>{children}</div>
);

export default Container;
