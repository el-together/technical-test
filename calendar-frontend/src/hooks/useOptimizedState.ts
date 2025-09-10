import { useState, useCallback, useMemo, useRef } from 'react';


export const useOptimizedState = <T>(initialValue: T) => {
  const [state, setState] = useState(initialValue);
  const previousValueRef = useRef(initialValue);


  const optimizedSetState = useCallback((newValue: T | ((prev: T) => T)) => {
    setState(prevState => {
      const nextState = typeof newValue === 'function' 
        ? (newValue as (prev: T) => T)(prevState)
        : newValue;
      

      if (typeof nextState === 'object' && nextState !== null) {
        if (JSON.stringify(nextState) === JSON.stringify(previousValueRef.current)) {
          return prevState;
        }
      } else if (nextState === previousValueRef.current) {
        return prevState; 
      }
      
      previousValueRef.current = nextState;
      return nextState;
    });
  }, []);

  return [state, optimizedSetState] as const;
};


export const useDebouncedState = <T>(initialValue: T, delay: number = 300) => {
  const [state, setState] = useState(initialValue);
  const [debouncedState, setDebouncedState] = useState(initialValue);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const setDebouncedValue = useCallback((value: T) => {
    setState(value);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setDebouncedState(value);
    }, delay);
  }, [delay]);

  return [state, debouncedState, setDebouncedValue] as const;
};


export const useThrottledState = <T>(initialValue: T, delay: number = 100) => {
  const [state, setState] = useState(initialValue);
  const [throttledState, setThrottledState] = useState(initialValue);
  const lastUpdateRef = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const setThrottledValue = useCallback((value: T) => {
    setState(value);
    
    const now = Date.now();
    const timeSinceLastUpdate = now - lastUpdateRef.current;
    
    if (timeSinceLastUpdate >= delay) {
      setThrottledState(value);
      lastUpdateRef.current = now;
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setThrottledState(value);
        lastUpdateRef.current = Date.now();
      }, delay - timeSinceLastUpdate);
    }
  }, [delay]);

  return [state, throttledState, setThrottledValue] as const;
};


export const useCachedValue = <T, Args extends readonly unknown[]>(
  computeFn: (...args: Args) => T,
  dependencies: Args,
  maxCacheSize: number = 10
) => {
  const cacheRef = useRef(new Map<string, { value: T; timestamp: number }>());
  
  return useMemo(() => {
    const cacheKey = JSON.stringify(dependencies);
    const cached = cacheRef.current.get(cacheKey);
    

    if (cached) {
      return cached.value;
    }
    

    const newValue = computeFn(...dependencies);
    

    if (cacheRef.current.size >= maxCacheSize) {

      const oldestKey = Array.from(cacheRef.current.keys())[0];
      cacheRef.current.delete(oldestKey);
    }
    

    cacheRef.current.set(cacheKey, {
      value: newValue,
      timestamp: Date.now(),
    });
    
    return newValue;
  }, dependencies);
};