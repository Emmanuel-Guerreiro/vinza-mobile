import { FilterModal } from "@/components/filters-modal";
import { FilterConfirmButton } from "@/components/filters-modal/filter-confirm-button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BodegaFilterSchema } from "../schemas";
import { BodegaFilterFormData, BodegaParams } from "../types";

interface BodegasFiltersProps {
  applyFilters: (filters: BodegaFilterFormData) => void;
  currentFilters?: BodegaParams;
}

export function BodegasFilters({
  applyFilters,
  currentFilters,
}: BodegasFiltersProps) {
  // Convert BodegaParams to BodegaFilterFormData format
  const getFormValues = (filters?: BodegaParams): BodegaFilterFormData => {
    if (!filters) {
      return {
        puntuacion: undefined,
      };
    }

    return {
      puntuacion: filters.puntuacion,
    };
  };

  const { handleSubmit, setValue, watch, reset } =
    useForm<BodegaFilterFormData>({
      resolver: zodResolver(BodegaFilterSchema),
      defaultValues: getFormValues(currentFilters),
      values: getFormValues(currentFilters),
    });

  const watchedValues = watch();

  const onSubmit = (data: BodegaFilterFormData) => {
    applyFilters(data);
  };

  return (
    <FilterModal
      onClose={() => {
        reset(getFormValues(currentFilters));
      }}
    >
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Filtrar bodegas</Text>
      </View>

      {/* Puntuación mínima */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Valoración mínima</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => {
                const newValue =
                  watchedValues.puntuacion === star ? undefined : star;
                setValue("puntuacion", newValue);
              }}
              style={styles.starButton}
            >
              <IconSymbol
                name="star.fill"
                size={28}
                color={
                  watchedValues.puntuacion && star <= watchedValues.puntuacion
                    ? "#FFD700"
                    : "#E0E0E0"
                }
              />
            </TouchableOpacity>
          ))}
        </View>
        {watchedValues.puntuacion && (
          <Text style={styles.starRatingText}>
            {watchedValues.puntuacion}{" "}
            {watchedValues.puntuacion === 1
              ? "estrella mínima"
              : "estrellas mínimas"}
          </Text>
        )}
      </View>

      <FilterConfirmButton applyFilters={handleSubmit(onSubmit)} />
    </FilterModal>
  );
}

const styles = StyleSheet.create({
  modalHeader: {
    alignItems: "center",
    marginBottom: 30,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  filterSection: {
    marginBottom: 30,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  filterInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  filterInputText: {
    fontSize: 16,
    color: "#333",
  },
  starsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  starButton: {
    padding: 4,
  },
  starRatingText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
  },
});
