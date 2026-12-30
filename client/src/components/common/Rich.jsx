// Shows *starred* words in the accent colour
const Rich = ({ text = "" }) =>
  text.split(/\*([^*]+)\*/g).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-accent">
        {part}
      </span>
    ) : (
      part
    )
  );

export default Rich;
