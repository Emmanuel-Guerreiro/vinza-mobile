import { EventoSkeleton } from "@/components/evento-skeleton";
import { NavigationHeader } from "@/components/navigation-header";
import { ReservaChoiceModal } from "@/components/reserva-choice-modal";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/colors";
import { BorderRadius, Shadows, Spacing, TextSizes } from "@/constants/spacing";
import { EVENTO_QUERY_KEY, getEvento, getEventos } from "@/modules/evento/api";
import { EventCard } from "@/modules/evento/components/card";
import { EstadoInstanciaEventoEnum, Evento } from "@/modules/evento/types";
import { getRecorridos, RECORRIDOS_QUERY_KEY } from "@/modules/recorridos/api";
import { EstadoRecorridoEnum } from "@/modules/recorridos/types";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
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

export default function EventoScreen() {
  const { id } = useLocalSearchParams();

  const [selectedInstanciaId, setSelectedInstanciaId] = useState<number | null>(
    null,
  );
  const [carouselIndex, setCarouselIndex] = useState(0);

  const { data: recorridos } = useQuery({
    queryKey: [
      RECORRIDOS_QUERY_KEY,
      { page: 1, limit: 1e9, estados: EstadoRecorridoEnum.PENDIENTE },
    ],
    queryFn: () =>
      getRecorridos({
        page: 1,
        limit: 1e9,
        estados: EstadoRecorridoEnum.PENDIENTE,
      }),
  });

  const { data: evento, isLoading: isLoadingEvento } = useQuery({
    queryKey: [EVENTO_QUERY_KEY, id],
    queryFn: () => getEvento(Number(id)),
  });

  const { data: related } = useQuery({
    queryKey: [EVENTO_QUERY_KEY, "related", evento?.sucursal?.bodega?.id, id],
    queryFn: () =>
      getEventos({
        page: 1,
        limit: 10,
        bodegaId: evento?.sucursal?.bodega?.id,
      }),
    enabled: !!evento?.sucursal?.bodega?.id,
  });

  const isRecurrente = (evento?.recurrencias?.length ?? 0) > 1;
  const hasRecorridos = (recorridos?.items?.length ?? 0) > 0;
  const hasMultipleImages = (evento?.multimedia?.length ?? 0) > 1;
  const fallbackImageUrl =
    "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop";

  const screenWidth = Dimensions.get("window").width;

  const handleReservar = (instanciaId?: number) => {
    if (hasRecorridos) {
      if (!instanciaId) {
        return;
      }
      setSelectedInstanciaId(instanciaId);
    } else {
      // No recorridos - go directly to crear-recorrido
      const targetInstanciaId = instanciaId || Number(id);
      router.push(`/crear-recorrido?instanciaEventoId=${targetInstanciaId}`);
    }
  };

  const handleOpenMap = () => {
    const sucursal = evento?.sucursal;
    if (!sucursal) return;

    // If we have coordinates, use them for better accuracy
    if (sucursal.latitude && sucursal.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${sucursal.latitude},${sucursal.longitude}`;
      Linking.openURL(url);
    } else if (sucursal.direccion) {
      // Otherwise, use the address
      const encodedAddress = encodeURIComponent(sucursal.direccion);
      const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
      Linking.openURL(url);
    }
  };

  if (isLoadingEvento) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <NavigationHeader title="Evento" />
        <EventoSkeleton />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bodegaImageContainer}>
        {hasMultipleImages && evento?.multimedia ? (
          <>
            <Carousel
              width={screenWidth}
              height={200}
              data={evento.multimedia}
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
              {evento.multimedia.map((_, index) => (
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
              uri: evento?.multimedia?.[0]?.url ?? fallbackImageUrl,
            }}
            style={styles.bodegaImage}
            resizeMode="cover"
          />
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.eventoInfo}>
          <Text style={styles.eventoName}>{evento?.nombre}</Text>
          <Text style={styles.eventoDescription}>{evento?.descripcion}</Text>
          <View style={styles.infoTopRow}>
            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <MaterialIcons name="bolt" size={20} color="#FF8C00" />
                <Text style={styles.infoLabel}>TIPO</Text>
              </View>
              <Text style={styles.infoValue}>
                {isRecurrente ? "Recurrente" : "Único"}
              </Text>
            </View>

            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <MaterialIcons name="star-outline" size={20} color="#FF8C00" />
                <Text style={styles.infoLabel}>CALIFICACIÓN</Text>
              </View>
              <View style={styles.ratingValueContainer}>
                <Text style={styles.infoValue}>
                  {evento?.valoracionMedia?.[0]?.valor_medio ??
                    "Sin valoraciones aún"}
                </Text>
                {evento?.valoracionMedia?.[0]?.valor_medio && (
                  <IconSymbol name="star.fill" size={12} color="#FFD700" />
                )}
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Precio Section */}
          <View style={styles.infoSection}>
            <View style={styles.infoHeader}>
              <MaterialIcons name="attach-money" size={20} color="#22C55E" />
              <Text style={styles.infoLabel}>PRECIO</Text>
            </View>
            <Text style={styles.priceValue}>
              $
              {evento?.precio
                ? evento.precio.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : "0.00"}
            </Text>
            <Text style={styles.priceSubtext}>por persona</Text>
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
              {evento?.sucursal?.direccion ?? "Dirección no disponible"}
            </Text>
            <TouchableOpacity
              style={styles.mapLink}
              onPress={handleOpenMap}
              activeOpacity={0.7}
            >
              <Text style={styles.mapLinkText}>Ver en mapa →</Text>
            </TouchableOpacity>
          </View>
        </View>
        {!isRecurrente && (
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.reserveButton}
              onPress={() => handleReservar(evento?.instancias?.[0]?.id)}
            >
              <Text style={styles.reserveButtonText}>Reservar</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity
              style={styles.puntuarButton}
              onPress={() =>
                router.push(`/puntuar/${evento?.instancias?.[0]?.id}`)
              }
            >
              <Text style={styles.puntuarButtonText}>Puntuar</Text>
            </TouchableOpacity> */}
          </View>
        )}
        {isRecurrente && (
          <>
            <View style={styles.datesTitleContainer}>
              <IconSymbol
                name="calendar"
                size={20}
                color={Colors.light.primary}
              />
              <Text style={styles.datesTitle}>Fechas disponibles</Text>
            </View>
            <View style={styles.instancesContainer}>
              {evento?.instancias
                ?.filter(
                  (instancia) =>
                    instancia?.estado?.nombre ===
                    EstadoInstanciaEventoEnum.ACTIVA,
                )
                ?.map((item, index) => (
                  <View key={item.id} style={styles.instanceCard}>
                    <View style={styles.instanceHeader}>
                      <View style={styles.instanceNumberBadge}>
                        <Text style={styles.instanceNumberText}>
                          {index + 1}
                        </Text>
                      </View>
                      <View style={styles.instanceDateContainer}>
                        <View style={styles.dateRow}>
                          <IconSymbol
                            name="calendar"
                            size={16}
                            color={Colors.light.text.secondary}
                          />
                          <Text style={styles.instanceDateText}>
                            {dayjs(item.fecha).format("DD/MM/YYYY")}
                          </Text>
                        </View>
                        <View style={styles.timeRow}>
                          <IconSymbol
                            name="clock"
                            size={16}
                            color={Colors.light.text.secondary}
                          />
                          <Text style={styles.instanceTimeText}>
                            {dayjs(item.fecha).format("HH:mm")}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.instanceReserveButton}
                      onPress={() => handleReservar(item.id)}
                      activeOpacity={0.8}
                    >
                      <IconSymbol
                        name="plus.circle.fill"
                        size={18}
                        color={Colors.light.white}
                      />
                      <Text style={styles.instanceReserveButtonText}>
                        Reservar
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
            </View>
          </>
        )}
        {related?.items?.length && related.items.length > 0 && (
          <Text style={styles.relatedTitle}>Mas eventos de esta bodega</Text>
        )}
        <View style={styles.relatedContainer}>
          {related?.items?.map((evento: Evento) => (
            <EventCard key={evento.id} evento={evento} hideBodegaName />
          ))}
        </View>
      </View>
      {!!selectedInstanciaId && (
        <ReservaChoiceModal
          visible={selectedInstanciaId !== null}
          onClose={() => setSelectedInstanciaId(null)}
          instanciaEventoId={selectedInstanciaId || 0}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  eventoName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginBottom: Spacing.md,
  },
  eventoDescription: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    marginBottom: Spacing.lg,
  },
  eventoInfo: {
    marginBottom: Spacing.sm,
    backgroundColor: Colors.light.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    display: "flex",
    flexDirection: "column",
    ...Shadows.sm,
    marginTop: 20,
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
  priceValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginTop: Spacing.xs,
  },
  priceSubtext: {
    fontSize: 12,
    color: Colors.light.text.secondary,
    marginTop: Spacing.xs,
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
  ratingContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  bodegaImageContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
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
  buttonsContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  reserveButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    flex: 1,
  },
  reserveButtonText: {
    color: Colors.light.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  puntuarButton: {
    backgroundColor: Colors.light.white,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    flex: 1,
  },
  puntuarButtonText: {
    color: Colors.light.primary,
    fontSize: 18,
    fontWeight: "bold",
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.light.text.primary,
  },
  datesTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.gray.primary,
  },
  datesTitle: {
    fontSize: TextSizes.lg,
    fontWeight: "600",
    color: Colors.light.text.primary,
  },
  instancesContainer: {
    flexDirection: "column",
    gap: Spacing.md,
  },
  instanceCard: {
    backgroundColor: Colors.light.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius["2xl"],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...Shadows.md,
    borderWidth: 1,
    borderColor: Colors.light.gray.secondary,
  },
  instanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  instanceNumberBadge: {
    backgroundColor: Colors.light.primary,
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  instanceNumberText: {
    color: Colors.light.white,
    fontSize: TextSizes.sm,
    fontWeight: "700",
  },
  instanceDateContainer: {
    flexDirection: "column",
    gap: Spacing.xs,
    flex: 1,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  instanceDateText: {
    fontSize: TextSizes.md,
    fontWeight: "600",
    color: Colors.light.text.primary,
  },
  instanceTimeText: {
    fontSize: TextSizes.sm,
    color: Colors.light.text.secondary,
    fontWeight: "500",
  },
  instanceReserveButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  instanceReserveButtonText: {
    color: Colors.light.white,
    fontSize: TextSizes.sm,
    fontWeight: "600",
  },
  relatedContainer: {
    display: "flex",
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: 100,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  statusLabel: {
    fontSize: 14,
    color: Colors.light.text.secondary,
  },
});
