import { SearchBar } from "@/components/searchbar";
import { Colors } from "@/constants/colors";
import { Spacing } from "@/constants/spacing";
import { BODERGA_QUERY_KEY, getBodegas } from "@/modules/bodega/api";
import { BodegaCard } from "@/modules/bodega/components/card";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  VirtualizedList,
} from "react-native";
import { Bodega, BodegaFilterFormData, BodegaParams } from "../types";
import { BodegasFilters } from "./filters";

const defaultFilters: BodegaParams = {
  page: 1,
  limit: 1e9,
};

export function BodegaHomePage() {
  const [filters, setFilters] = useState<BodegaParams>(defaultFilters);
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [
      BODERGA_QUERY_KEY,
      {
        ...defaultFilters,
        ...filters,
      },
    ],
    queryFn: () =>
      getBodegas({
        ...defaultFilters,
        ...filters,
      }),
  });

  const bodegasItems = useMemo(() => {
    return data?.items ?? [];
  }, [JSON.stringify(data?.items), JSON.stringify(filters)]);

  const handleFilterConfirm = (newFilters: BodegaFilterFormData) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const resetFilters = async () => {
    setFilters(defaultFilters);
    await queryClient.invalidateQueries({
      queryKey: [BODERGA_QUERY_KEY],
      exact: false,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.searchFiltersContainerWrapper}>
          <View style={styles.searchFiltersContainer}>
            <SearchBar
              search={filters.nombre ?? ""}
              setSearch={(value) => setFilters({ ...filters, nombre: value })}
            />
            <BodegasFilters
              applyFilters={handleFilterConfirm}
              currentFilters={filters}
            />
          </View>
          {JSON.stringify(filters) !== JSON.stringify(defaultFilters) && (
            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.clearFiltersButton}>Limpiar filtros</Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading && <ActivityIndicator size="large" />}
        {bodegasItems && bodegasItems.length > 0 ? (
          <VirtualizedList
            data={bodegasItems}
            renderItem={({ item }: { item: Bodega }) => (
              <BodegaCard bodega={item} />
            )}
            keyExtractor={(item) => item.id.toString()}
            getItemCount={() => bodegasItems?.length ?? 0}
            getItem={(_, index) => bodegasItems?.[index]}
            refreshControl={
              <RefreshControl refreshing={isFetching} onRefresh={refetch} />
            }
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <Text style={styles.noResults}>No hay bodegas disponibles</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  searchContainer: {
    marginBottom: 20,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.white,
    width: "90%",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    maxWidth: "100%",
    fontSize: 16,
    color: "#333",
  },
  searchFiltersContainer: {
    maxWidth: "100%",
    flexDirection: "row",
    paddingVertical: Spacing.md,
    alignItems: "center",
    paddingRight: 10,
  },
  searchFiltersContainerWrapper: {
    paddingVertical: Spacing.md,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  clearFiltersButton: {
    fontSize: 16,
    color: Colors.light.text.primary,
    textAlign: "center",
    marginTop: Spacing.md,
    textDecorationLine: "underline",
  },
  noResults: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    textAlign: "center",
    marginTop: Spacing.md,
  },
});
