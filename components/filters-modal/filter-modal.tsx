import React, { ReactNode } from "react";
import { FilterModalInternal } from "./base-filter-internal";
import { FilterModalProvider } from "./filter-modal-context";

interface FilterModalProps {
  children: ReactNode;
  onClose?: () => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  children,
  onClose,
}) => {
  return (
    <FilterModalProvider onClose={onClose}>
      <FilterModalInternal>{children}</FilterModalInternal>
    </FilterModalProvider>
  );
};
