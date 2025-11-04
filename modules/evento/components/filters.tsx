import { FilterModal } from "@/components/filters-modal";
import { FilterConfirmButton } from "@/components/filters-modal/filter-confirm-button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { BODERGA_QUERY_KEY, getBodegas } from "@/modules/bodega/api";
import { Bodega } from "@/modules/bodega/types";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CATEGORIA_EVENTOS_QUERY_KEY, findCategoriasEventos } from "../api";
import { EventoFilterSchema } from "../schemas";
import { CategoriaEvento, EventoFilterFormData, EventoParams } from "../types";

interface EventosFiltersProps {
  applyFilters: (filters: EventoFilterFormData) => void;
  currentFilters?: EventoParams;
}

export function EventosFilters({
  applyFilters,
  currentFilters,
}: EventosFiltersProps) {
  const [showCategoriaPicker, setShowCategoriaPicker] = useState(false);
  const [showBodegaPicker, setShowBodegaPicker] = useState(false);
  const [showFechaDesdePicker, setShowFechaDesdePicker] = useState(false);
  const [showFechaHastaPicker, setShowFechaHastaPicker] = useState(false);
  const [categoriaSearch, setCategoriaSearch] = useState("");
  const [bodegaSearch, setBodegaSearch] = useState("");

  // Convert EventoParams to EventoFilterFormData format
  const getFormValues = (filters?: EventoParams): EventoFilterFormData => {
    if (!filters) {
      return {
        puntuacionMinima: undefined,
        categoriaId: undefined,
        precioMinimo: undefined,
        precioMaximo: undefined,
        bodegaId: undefined,
        fechaDesde: undefined,
        fechaHasta: undefined,
      };
    }

    return {
      puntuacionMinima: filters.puntuacionMinima,
      categoriaId: filters.categoriaId,
      precioMinimo: filters.precioMinimo,
      precioMaximo: filters.precioMaximo,
      bodegaId: filters.bodegaId,
      fechaDesde: filters.fechaDesde ? new Date(filters.fechaDesde) : undefined,
      fechaHasta: filters.fechaHasta ? new Date(filters.fechaHasta) : undefined,
    };
  };

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<EventoFilterFormData>({
    resolver: zodResolver(EventoFilterSchema),
    defaultValues: getFormValues(currentFilters),
    values: getFormValues(currentFilters),
  });

  const { data: categoriasResponse } = useQuery({
    queryKey: [CATEGORIA_EVENTOS_QUERY_KEY],
    queryFn: findCategoriasEventos,
  });

  const { data: bodegas } = useQuery({
    queryKey: [BODERGA_QUERY_KEY, { page: 1, limit: 100 }],
    queryFn: () => getBodegas({ page: 1, limit: 100 }),
  });

  const categorias = categoriasResponse;
  const watchedValues = watch();

  // Filter and limit categorias
  const filteredCategorias = categorias
    ?.filter((categoria) =>
      categoria.nombre.toLowerCase().includes(categoriaSearch.toLowerCase()),
    )
    .slice(0, 3);

  // Filter and limit bodegas
  const filteredBodegas = bodegas?.items
    ?.filter((bodega) =>
      bodega.nombre.toLowerCase().includes(bodegaSearch.toLowerCase()),
    )
    .slice(0, 2);

  const onSubmit = (data: EventoFilterFormData) => {
    setShowCategoriaPicker(false);
    setShowBodegaPicker(false);
    setShowFechaDesdePicker(false);
    setShowFechaHastaPicker(false);
    applyFilters(data);
  };

  const getCategoriaText = (categoriaId: number | undefined) => {
    if (!categoriaId || categoriaId === -1) return "Seleccionar categoría";
    const categoria = categorias?.find((c) => c.id === categoriaId);
    return categoria?.nombre || "Categoría no encontrada";
  };

  const getBodegaText = (bodegaId: number | undefined) => {
    if (!bodegaId || bodegaId === -1) return "Seleccionar bodega";
    const bodega = bodegas?.items?.find((b) => b.id === bodegaId);
    return bodega?.nombre || "Bodega no encontrada";
  };

  const handleCategoriaPickerOpen = () => {
    setShowCategoriaPicker(!showCategoriaPicker);
    setShowBodegaPicker(false);
    setCategoriaSearch(""); // Reset search when opening
  };

  const handleBodegaPickerOpen = () => {
    setShowBodegaPicker(!showBodegaPicker);
    setShowCategoriaPicker(false);
    setBodegaSearch(""); // Reset search when opening
  };

  const renderCategoriaItem = ({ item }: { item: CategoriaEvento }) => {
    if (item.id === -1) {
      return (
        <TouchableOpacity
          style={styles.pickerOption}
          onPress={() => {
            setValue("categoriaId", undefined);
            setShowCategoriaPicker(false);
          }}
        >
          <Text style={styles.pickerOptionText}>Todas las categorías</Text>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity
        style={styles.pickerOption}
        onPress={() => {
          setValue("categoriaId", item.id);
          setShowCategoriaPicker(false);
        }}
      >
        <Text style={styles.pickerOptionText}>{item.nombre}</Text>
      </TouchableOpacity>
    );
  };

  const renderBodegaItem = ({ item }: { item: Bodega }) => {
    if (item.id === -1) {
      return (
        <TouchableOpacity
          style={styles.pickerOption}
          onPress={() => {
            setValue("bodegaId", undefined);
            setShowBodegaPicker(false);
          }}
        >
          <Text style={styles.pickerOptionText}>Todas las bodegas</Text>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity
        style={styles.pickerOption}
        onPress={() => {
          setValue("bodegaId", item.id);
          setShowBodegaPicker(false);
        }}
      >
        <Text style={styles.pickerOptionText}>{item.nombre}</Text>
      </TouchableOpacity>
    );
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return "Seleccionar fecha";
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.keyboardAvoidingView}
      keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 20}
    >
      <FilterModal
        onClose={() => {
          reset(getFormValues(currentFilters));
        }}
      >
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Filtrar eventos</Text>
        </View>

        {/* Puntuación mínima */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Puntuación mínima</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => {
                  const newValue =
                    watchedValues.puntuacionMinima === star ? undefined : star;
                  setValue("puntuacionMinima", newValue);
                }}
                style={styles.starButton}
              >
                <IconSymbol
                  name="star.fill"
                  size={28}
                  color={
                    watchedValues.puntuacionMinima &&
                    star <= watchedValues.puntuacionMinima
                      ? "#FFD700"
                      : "#E0E0E0"
                  }
                />
              </TouchableOpacity>
            ))}
          </View>
          {watchedValues.puntuacionMinima && (
            <Text style={styles.starRatingText}>
              {watchedValues.puntuacionMinima}{" "}
              {watchedValues.puntuacionMinima === 1
                ? "estrella mínima"
                : "estrellas mínimas"}
            </Text>
          )}
        </View>

        {/* Categoría de evento */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Categoría de evento</Text>
          <TouchableOpacity
            style={styles.filterInput}
            onPress={handleCategoriaPickerOpen}
          >
            <Text style={styles.filterInputText}>
              {getCategoriaText(watchedValues.categoriaId)}
            </Text>
            <IconSymbol name="chevron.down" size={16} color="#666" />
          </TouchableOpacity>
          {showCategoriaPicker && (
            <View style={styles.pickerContainer}>
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar categoría..."
                  value={categoriaSearch}
                  onChangeText={setCategoriaSearch}
                  placeholderTextColor="#999"
                />
              </View>

              {filteredCategorias && filteredCategorias.length > 0 ? (
                [
                  {
                    id: -1,
                    nombre: "Todas las categorías",
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    deleted_at: null,
                  },
                  ...filteredCategorias,
                ].map((item) => (
                  <View key={item.id.toString()}>
                    {renderCategoriaItem({ item })}
                  </View>
                ))
              ) : (
                <Text style={styles.noResultsText}>
                  No se encontraron categorías
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Rango de precio */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Rango de precio</Text>
          <View style={styles.priceRangeContainer}>
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Mínimo</Text>
              <Controller
                control={control}
                name="precioMinimo"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={[
                      styles.priceInput,
                      errors.precioMinimo && styles.inputError,
                    ]}
                    placeholder="0"
                    value={value?.toString() || ""}
                    onChangeText={(text) =>
                      onChange(text ? Number(text) : undefined)
                    }
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                  />
                )}
              />
            </View>
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Máximo</Text>
              <Controller
                control={control}
                name="precioMaximo"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={[
                      styles.priceInput,
                      errors.precioMaximo && styles.inputError,
                    ]}
                    placeholder="1000"
                    value={value?.toString() || ""}
                    onChangeText={(text) =>
                      onChange(text ? Number(text) : undefined)
                    }
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                  />
                )}
              />
            </View>
          </View>
          {(errors.precioMinimo || errors.precioMaximo) && (
            <Text style={styles.errorText}>
              {errors.precioMinimo?.message || errors.precioMaximo?.message}
            </Text>
          )}
        </View>

        {/* Bodega */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Bodega</Text>
          <TouchableOpacity
            style={styles.filterInput}
            onPress={handleBodegaPickerOpen}
          >
            <Text style={styles.filterInputText}>
              {getBodegaText(watchedValues.bodegaId)}
            </Text>
            <IconSymbol name="chevron.down" size={16} color="#666" />
          </TouchableOpacity>
          {showBodegaPicker && (
            <View style={styles.pickerContainer}>
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar bodega..."
                  value={bodegaSearch}
                  onChangeText={setBodegaSearch}
                  placeholderTextColor="#999"
                />
              </View>

              {filteredBodegas && filteredBodegas.length > 0 ? (
                [
                  {
                    id: -1,
                    nombre: "Todas las bodegas",
                    descripcion: "",
                    telefono: "",
                  },
                  ...filteredBodegas,
                ].map((item) => (
                  <View key={item.id.toString()}>
                    {renderBodegaItem({ item })}
                  </View>
                ))
              ) : (
                <Text style={styles.noResultsText}>
                  No se encontraron bodegas
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Fecha desde */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Fecha desde</Text>
          <TouchableOpacity
            style={styles.filterInput}
            onPress={() => setShowFechaDesdePicker(true)}
          >
            <Text style={styles.filterInputText}>
              {formatDate(watchedValues.fechaDesde)}
            </Text>
            <IconSymbol name="chevron.down" size={16} color="#666" />
          </TouchableOpacity>
          {showFechaDesdePicker && (
            <DateTimePicker
              value={watchedValues.fechaDesde || new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event: DateTimePickerEvent, date?: Date) => {
                setShowFechaDesdePicker(false);
                if (date && event.type !== "dismissed") {
                  setValue("fechaDesde", date, { shouldValidate: true });
                }
              }}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* Fecha hasta */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Fecha hasta</Text>
          <TouchableOpacity
            style={styles.filterInput}
            onPress={() => setShowFechaHastaPicker(true)}
          >
            <Text style={styles.filterInputText}>
              {formatDate(watchedValues.fechaHasta)}
            </Text>
            <IconSymbol name="chevron.down" size={16} color="#666" />
          </TouchableOpacity>
          {showFechaHastaPicker && (
            <DateTimePicker
              value={
                watchedValues.fechaHasta ||
                watchedValues.fechaDesde ||
                new Date()
              }
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event: DateTimePickerEvent, date?: Date) => {
                setShowFechaHastaPicker(false);
                if (date && event.type !== "dismissed") {
                  setValue("fechaHasta", date, { shouldValidate: true });
                }
              }}
              minimumDate={watchedValues.fechaDesde || new Date()}
            />
          )}
        </View>

        <FilterConfirmButton applyFilters={handleSubmit(onSubmit)} />
      </FilterModal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidingView: {},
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
  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginTop: 8,
    maxHeight: 200,
  },
  pickerOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  pickerOptionText: {
    fontSize: 16,
    color: "#333",
  },
  priceRangeContainer: {
    flexDirection: "row",
    gap: 12,
  },
  priceInputContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  priceInput: {
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    fontSize: 16,
    color: "#333",
  },
  inputError: {
    borderColor: "#ff4444",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 14,
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    marginBottom: 8,
  },
  searchInput: {
    fontSize: 14,
    color: "#333",
    padding: 0,
  },
  noResultsText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    paddingVertical: 10,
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
