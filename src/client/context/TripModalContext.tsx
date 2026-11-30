import React, { createContext, useContext, useState } from "react";

interface TripModalInitial {
  destinationSlugs?: string[];
  durationDays?: number;
  adultCount?: number;
  childCount?: number;
  startDate?: string;
}

interface TripModalContextValue {
  isOpen: boolean;
  initial: TripModalInitial;
  openTripModal: (initial?: TripModalInitial) => void;
  closeTripModal: () => void;
}

const TripModalContext = createContext<TripModalContextValue | null>(null);

export function TripModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initial, setInitial] = useState<TripModalInitial>({});

  const openTripModal = (opts?: TripModalInitial) => {
    setInitial(opts || {});
    setIsOpen(true);
  };

  const closeTripModal = () => {
    setIsOpen(false);
  };

  return (
    <TripModalContext.Provider
      value={{ isOpen, initial, openTripModal, closeTripModal }}
    >
      {children}
    </TripModalContext.Provider>
  );
}

export function useTripModal() {
  const ctx = useContext(TripModalContext);
  if (!ctx) throw new Error("useTripModal must be used inside TripModalProvider");
  return ctx;
}
