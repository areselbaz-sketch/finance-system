import { createContext, useContext } from "react";
import type { Route } from "../../../shared/routes";

export const NavContext = createContext<(r: Route) => void>(() => undefined);
export const useGo = () => useContext(NavContext);
