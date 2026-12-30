import * as ReactModule from "react";

// react server component
const Bar = ({ runtimeProps, status }) => {
  const React = runtimeProps.React ?? ReactModule;

  React.useId(); // for testing

  return React.createElement(
    "div",
    {
      className: "bar-content",
      style: { color: "red", marginTop: "1rem" },
    },
    status
      ? "Imports shouldn't work, you should not see the message from imported <Bar /> component."
      : "Imports work, so I am able to say HELLO from imported <Bar /> component."
  );
};

export default Bar;
