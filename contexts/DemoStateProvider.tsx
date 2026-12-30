"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Props = {
  children: ReactNode;
};

const INITIAL_STATE = {
  counter: 0,
  value: "",
};

const DemoStateContext = createContext<typeof INITIAL_STATE>(INITIAL_STATE);

export const useDemoContext = () => {
  return useContext(DemoStateContext);
};

// const DemoStateConsumer = ({ children }: Props): React.JSX.Element => {
//   return <DemoStateContext.Consumer>{children}</DemoStateContext.Consumer>;
// };

const DemoStateProvider = ({ children }: Props): React.JSX.Element => {
  const [counter, setCounter] = useState(10);
  const value = counter === 0 ? "demo ended" : "demo started";

  useEffect(() => {
    if (counter === 0) return;

    const interval = setInterval(() => {
      setCounter((prevCounter) => prevCounter - 1);
    }, 1000);

    // Cleanup interval on counter change and component unmount
    return () => clearInterval(interval);
  }, [counter]);

  // Context value
  const contextValue = {
    counter,
    value,
  };

  return (
    <DemoStateContext.Provider value={contextValue}>
      {children}
    </DemoStateContext.Provider>
  );
};

export default DemoStateProvider;
