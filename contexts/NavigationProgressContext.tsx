import { useBoolean } from "@chakra-ui/react";
import {
  createContext,
  ReactElement,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import invariant from "tiny-invariant";
import NavigationProgressBar from "../components/common/NavigationProgressBar";

type NavigationProgressContextProps = {
  children: ReactNode;
};

interface NavigationProgressActions {
  start: () => void;
  done: () => void;
}

const NavigationProgressContext = createContext<
  NavigationProgressActions | undefined
>(undefined);

export const NavigationProgressProvider = ({
  children,
}: NavigationProgressContextProps): ReactElement => {
  const step = useRef(5);
  const doneTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [value, setValue] = useState(0);
  const [isOn, setOn] = useBoolean(false);

  useEffect(() => {
    if (isOn) {
      let timeout: ReturnType<typeof setTimeout>;
      if (value < 20) {
        step.current = 5;
      } else if (value < 40) {
        step.current = 4;
      } else if (value < 60) {
        step.current = 3;
      } else if (value < 80) {
        step.current = 2;
      } else {
        step.current = 1;
      }

      if (value <= 98) {
        timeout = setTimeout(() => {
          setValue((prev) => prev + step.current);
        }, 500);
      }

      return () => {
        if (timeout) {
          clearTimeout(timeout);
        }
      };
    }
  }, [value, isOn]);

  useEffect(() => {
    return () => {
      if (doneTimeoutRef.current) {
        clearTimeout(doneTimeoutRef.current);
      }
    };
  }, []);

  const start = useCallback(() => {
    if (doneTimeoutRef.current) {
      clearTimeout(doneTimeoutRef.current);
      doneTimeoutRef.current = null;
    }
    setValue(0);
    setOn.on();
  }, [setOn]);

  const done = useCallback(() => {
    if (doneTimeoutRef.current) {
      clearTimeout(doneTimeoutRef.current);
    }
    setValue(100);
    doneTimeoutRef.current = setTimeout(() => {
      setOn.off();
      doneTimeoutRef.current = null;
    }, 200);
  }, [setOn]);

  const contextValue = useMemo(() => ({ start, done }), [start, done]);

  return (
    <NavigationProgressContext.Provider value={contextValue}>
      {isOn ? <NavigationProgressBar value={value} /> : null}
      {children}
    </NavigationProgressContext.Provider>
  );
};

export const useNavigationProgress = (): NavigationProgressActions => {
  const context = useContext(NavigationProgressContext);
  invariant(
    context !== undefined,
    "useNavigationProgress must be used within NavigationProgressProvider"
  );
  return context;
};
