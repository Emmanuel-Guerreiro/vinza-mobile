import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/colors";
import { BorderRadius, Shadows, Spacing } from "@/constants/spacing";
import { BODERGA_QUERY_KEY, getBodega } from "@/modules/bodega/api";
import { EVENTO_QUERY_KEY, getEventos } from "@/modules/evento/api";
import { EventCard } from "@/modules/evento/components/card";
import { Evento, Multimedia } from "@/modules/evento/types";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

export default function BodegaScreen() {
  const { id } = useLocalSearchParams();
  const [carouselIndex, setCarouselIndex] = useState(0);

  const { data: bodega, isLoading: bodegaLoading } = useQuery({
    queryKey: [BODERGA_QUERY_KEY, id],
    queryFn: () => getBodega(Number(id)),
  });

  const { data: eventos, isLoading: eventosLoading } = useQuery({
    queryKey: [
      EVENTO_QUERY_KEY,
      id,
      "eventos",
      {
        page: 1,
        limit: 10,
        bodegaId: Number(id),
      },
    ],
    queryFn: () =>
      getEventos({
        bodegaId: Number(id),
        page: 1,
        limit: 10,
      }),
  });

  if (bodegaLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!bodega) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Bodega no encontrada</Text>
      </View>
    );
  }

  const mainSucursal = bodega.sucursales?.find((s) => s.es_principal);

  // Assuming bodega might have multimedia similar to evento
  // If not, we'll use fallback image
  const bodegaMultimedia = (bodega as unknown as { multimedia?: Multimedia[] })
    ?.multimedia;
  const hasMultipleImages = (bodegaMultimedia?.length ?? 0) > 1;
  const fallbackImageUrl =
    "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop";

  const screenWidth = Dimensions.get("window").width;

  const handleOpenMap = () => {
    if (!mainSucursal) return;

    // If we have coordinates, use them for better accuracy
    if (mainSucursal.latitude && mainSucursal.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${mainSucursal.latitude},${mainSucursal.longitude}`;
      Linking.openURL(url);
    } else if (mainSucursal.direccion) {
      // Otherwise, use the address
      const encodedAddress = encodeURIComponent(mainSucursal.direccion);
      const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
      Linking.openURL(url);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bodegaHeader}>
        <View style={styles.bodegaImageContainer}>
          {hasMultipleImages && bodegaMultimedia ? (
            <>
              <Carousel
                width={screenWidth}
                height={200}
                data={bodegaMultimedia}
                renderItem={({ item }) => (
                  <Image
                    source={{
                      uri: item.url ?? fallbackImageUrl,
                    }}
                    style={styles.bodegaImage}
                    resizeMode="cover"
                  />
                )}
                loop={false}
                autoPlay={false}
                onSnapToItem={(index) => setCarouselIndex(index)}
              />
              <View style={styles.paginationContainer}>
                {bodegaMultimedia.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.paginationDot,
                      index === carouselIndex && styles.paginationDotActive,
                    ]}
                  />
                ))}
              </View>
            </>
          ) : (
            <Image
              source={{
                uri: bodegaMultimedia?.[0]?.url ?? fallbackImageUrl,
              }}
              style={styles.bodegaImage}
              resizeMode="cover"
            />
          )}
        </View>
        <View style={styles.bodegaInfo}>
          <View style={styles.bodegaInfoCard}>
            <Text style={styles.bodegaName}>{bodega.nombre}</Text>
            <Text style={styles.bodegaDescription}>{bodega.descripcion}</Text>
            <View style={styles.infoTopRow}>
              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons name="store" size={20} color="#FF8C00" />
                  <Text style={styles.infoLabel}>SUCURSALES</Text>
                </View>
                <Text style={styles.infoValue}>
                  {bodega.sucursales?.length ?? 0}
                </Text>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons
                    name="star-outline"
                    size={20}
                    color="#FF8C00"
                  />
                  <Text style={styles.infoLabel}>CALIFICACIÓN</Text>
                </View>
                <View style={styles.ratingValueContainer}>
                  <Text style={styles.infoValue}>4.5</Text>
                  <IconSymbol name="star.fill" size={12} color="#FFD700" />
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Contacto Section */}
            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <MaterialIcons name="phone" size={20} color="#22C55E" />
                <Text style={styles.infoLabel}>CONTACTO</Text>
              </View>
              <Text style={styles.infoValue}>{bodega.telefono ?? "N/A"}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Dirección Section */}
            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <MaterialIcons name="location-on" size={20} color="#EF4444" />
                <Text style={styles.infoLabel}>DIRECCIÓN</Text>
              </View>
              <Text style={styles.infoValue}>
                {mainSucursal?.direccion ?? "Dirección no disponible"}
              </Text>
              {mainSucursal && (
                <TouchableOpacity
                  style={styles.mapLink}
                  onPress={handleOpenMap}
                  activeOpacity={0.7}
                >
                  <Text style={styles.mapLinkText}>Ver en mapa →</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Events Section */}
      <View style={styles.eventsSection}>
        <Text style={styles.eventsTitle}>Eventos disponibles</Text>
        {eventosLoading && <ActivityIndicator size="large" />}
        {!eventosLoading && (!eventos?.items || eventos.items.length === 0) && (
          <Text style={styles.noResults}>No hay eventos disponibles</Text>
        )}
        {eventos?.items?.map((evento: Evento) => (
          <EventCard hideBodegaName key={evento.id} evento={evento} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  bodegaHeader: {
    backgroundColor: Colors.light.background,
    marginBottom: Spacing.md,
    display: "flex",
    flexDirection: "column",
    gap: Spacing.md,
    // paddingVertical: Spacing.md,
  },
  bodegaImageContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  bodegaImage: {
    width: "100%",
    height: "auto",
    aspectRatio: 16 / 9,
    objectFit: "cover",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.text.secondary,
    opacity: 0.4,
  },
  paginationDotActive: {
    backgroundColor: Colors.light.primary,
    opacity: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bodegaInfo: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  bodegaName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginBottom: Spacing.md,
  },
  bodegaDescription: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  bodegaInfoCard: {
    marginBottom: Spacing.sm,
    backgroundColor: Colors.light.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    display: "flex",
    flexDirection: "column",
    ...Shadows.sm,
  },
  infoTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  infoSection: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: Spacing.xs,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.light.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.light.text.primary,
  },
  ratingValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.gray.secondary,
    marginVertical: Spacing.md,
  },
  mapLink: {
    alignSelf: "flex-end",
    marginTop: Spacing.sm,
  },
  mapLinkText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.light.primary,
  },
  sucursalInfo: {
    marginBottom: Spacing.sm,
    backgroundColor: Colors.light.gray.primary,
    padding: Spacing.md,
    borderRadius: 10,
    display: "flex",
    flexDirection: "column",
    gap: Spacing.sm,
  },
  sucursalLabel: {
    marginBottom: 4,
  },
  sucursalAddress: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    marginBottom: 4,
  },
  sucursalAclaraciones: {
    fontSize: 14,
    color: Colors.light.text.secondary,
    fontStyle: "italic",
  },
  branchesInfo: {
    marginBottom: Spacing.sm,
  },
  branchesLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.light.text.primary,
  },
  eventsSection: {
    paddingHorizontal: Spacing.lg,
  },
  eventsTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginBottom: Spacing.md,
  },
  noResults: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    textAlign: "center",
    marginTop: Spacing.md,
  },
  errorText: {
    fontSize: 18,
    color: Colors.light.text.secondary,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  ratingContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});
