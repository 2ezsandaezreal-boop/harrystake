import { createContext, useContext } from "react";

// True once the intro loader starts fading out, so entrance animations play where they can be seen.
export const PageReadyContext = createContext(true);

export const usePageReady = () => useContext(PageReadyContext);
