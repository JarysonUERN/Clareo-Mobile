import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  Header,
  Input,
  Card,
  Badge,
  Button,
  Avatar,
} from '../../components';
import { colors, spacing, typography, radius, shadows } from '../../theme';
import {
  CampaignCategory,
  DonationCampaign,
  formatCurrency,
} from '../../data/campaigns';
import { useCampaigns } from '../../contexts/CampaignContext';
import { MainStackParamList } from '../../types/navigation';

export type SortOption = 'relevantes' | 'perto_da_meta' | 'recentes';

const CATEGORIES: { label: CampaignCategory; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Todas', icon: 'grid-outline' },
  { label: 'Urgentes', icon: 'flame-outline' },
  { label: 'Alimentação', icon: 'restaurant-outline' },
  { label: 'Saúde', icon: 'medkit-outline' },
  { label: 'Educação', icon: 'school-outline' },
  { label: 'Moradia', icon: 'home-outline' },
  { label: 'Animais', icon: 'paw-outline' },
  { label: 'Outros', icon: 'apps-outline' },
];

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'relevantes', label: 'Mais relevantes' },
  { key: 'perto_da_meta', label: 'Perto da meta' },
  { key: 'recentes', label: 'Menor prazo' },
];

const ALL_CITIES_OPTION = 'Todas as cidades';

export function ExploreScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const {
    campaigns,
    savedIds,
    toggleSaveCampaign,
    isLoading,
    error,
    refresh,
  } = useCampaigns();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CampaignCategory>('Todas');
  const [selectedCity, setSelectedCity] = useState<string>(ALL_CITIES_OPTION);
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('relevantes');

  const availableCities = useMemo(() => {
    const countsMap = new Map<string, number>();
    campaigns.forEach((c) => {
      countsMap.set(c.location, (countsMap.get(c.location) || 0) + 1);
    });
    const citiesList = Array.from(countsMap.entries()).map(([city, count]) => ({
      city,
      count,
    }));
    return [
      { city: ALL_CITIES_OPTION, count: campaigns.length },
      ...citiesList,
    ];
  }, [campaigns]);

  const filteredModalCities = useMemo(() => {
    const q = citySearchQuery.trim().toLowerCase();
    if (!q) return availableCities;
    return availableCities.filter((item) =>
      item.city.toLowerCase().includes(q)
    );
  }, [availableCities, citySearchQuery]);

  const openCampaignDetails = (campaign: DonationCampaign) => {
    navigation.navigate('CampaignDetails', { campaignId: campaign.id });
  };

  const filteredCampaigns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = campaigns.filter((campaign) => {
      const matchesSearch =
        !query ||
        campaign.title.toLowerCase().includes(query) ||
        campaign.description.toLowerCase().includes(query) ||
        campaign.organizer.toLowerCase().includes(query) ||
        campaign.location.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'Todas'
          ? true
          : selectedCategory === 'Urgentes'
          ? !!campaign.isUrgent
          : campaign.category === selectedCategory;

      const matchesCity =
        selectedCity === ALL_CITIES_OPTION
          ? true
          : campaign.location === selectedCity;

      return matchesSearch && matchesCategory && matchesCity;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'perto_da_meta') {
        const pctA = a.raisedAmount / a.goalAmount;
        const pctB = b.raisedAmount / b.goalAmount;
        return pctB - pctA;
      }
      if (sortBy === 'recentes') {
        return a.daysLeft - b.daysLeft;
      }
      return 0;
    });
  }, [campaigns, searchQuery, selectedCategory, selectedCity, sortBy]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todas');
    setSelectedCity(ALL_CITIES_OPTION);
    setSortBy('relevantes');
  };

  return (
    <ScreenContainer edges={['left', 'right']}>
      <Header
        title="Campanhas de Doação"
        subtitle="Encontre causas verificadas e transforme vidas com sua contribuição"
      />

      {isLoading && (
        <Card variant="outlined" padding="md" style={styles.stateCard}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Carregando campanhas públicas...</Text>
        </Card>
      )}

      {!isLoading && error && (
        <Card variant="outlined" padding="md" style={styles.stateCard}>
          <Ionicons
            name="cloud-offline-outline"
            size={28}
            color={colors.textMuted}
          />
          <Text style={styles.stateText}>{error}</Text>
          <Button
            title="Tentar Novamente"
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={() => {
              void refresh();
            }}
            style={styles.retryButton}
          />
        </Card>
      )}

      {/* Search Bar */}
      <Input
        placeholder="Buscar por causa, ONG ou cidade..."
        leftIcon="search-outline"
        rightIcon={searchQuery ? 'close-circle' : undefined}
        onRightIconPress={searchQuery ? () => setSearchQuery('') : undefined}
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={styles.searchContainer}
      />

      {/* City Filter Bar */}
      <View style={styles.cityFilterSection}>
        <View style={styles.cityHeaderRow}>
          <View style={styles.cityLabelRow}>
            <Ionicons name="location-outline" size={16} color={colors.primary} />
            <Text style={styles.citySectionTitle}>Filtrar por cidade</Text>
          </View>

          <TouchableOpacity
            style={styles.cityModalTrigger}
            activeOpacity={0.75}
            onPress={() => {
              setCitySearchQuery('');
              setIsCityModalOpen(true);
            }}
          >
            <Text style={styles.cityModalTriggerText}>Ver lista completa</Text>
            <Ionicons name="chevron-down" size={15} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cityChipsScroll}
        >
          {availableCities.map(({ city, count }) => {
            const isSelected = selectedCity === city;
            return (
              <TouchableOpacity
                key={city}
                activeOpacity={0.75}
                onPress={() => setSelectedCity(city)}
                style={[styles.cityChip, isSelected && styles.cityChipActive]}
              >
                <Ionicons
                  name={city === ALL_CITIES_OPTION ? 'earth-outline' : 'location'}
                  size={14}
                  color={isSelected ? colors.primary : colors.textMuted}
                  style={styles.cityChipIcon}
                />
                <Text
                  style={[
                    styles.cityChipText,
                    isSelected && styles.cityChipTextActive,
                  ]}
                >
                  {city}
                </Text>
                <View
                  style={[
                    styles.cityCountBadge,
                    isSelected && styles.cityCountBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.cityCountText,
                      isSelected && styles.cityCountTextActive,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Category Filter Chips */}
      <View style={styles.filtersSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScrollContent}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.label;
            return (
              <TouchableOpacity
                key={cat.label}
                activeOpacity={0.75}
                onPress={() => setSelectedCategory(cat.label)}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
              >
                <Ionicons
                  name={cat.icon}
                  size={16}
                  color={isSelected ? colors.textInverse : colors.textSecondary}
                  style={styles.chipIcon}
                />
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Secondary Sort & Results Counter Row */}
        <View style={styles.sortRow}>
          <Text style={styles.resultsCount}>
            {filteredCampaigns.length}{' '}
            {filteredCampaigns.length === 1
              ? 'campanha encontrada'
              : 'campanhas encontradas'}
            {selectedCity !== ALL_CITIES_OPTION ? ` em ${selectedCity}` : ''}
          </Text>

          <View style={styles.sortPills}>
            {SORT_OPTIONS.map((option) => {
              const active = sortBy === option.key;
              return (
                <TouchableOpacity
                  key={option.key}
                  onPress={() => setSortBy(option.key)}
                  style={[styles.sortPill, active && styles.sortPillActive]}
                >
                  <Text
                    style={[
                      styles.sortPillText,
                      active && styles.sortPillTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* Vertical List of Donation Cards */}
      {!isLoading && !error && filteredCampaigns.length === 0 ? (
        <Card variant="outlined" padding="xl" style={styles.emptyCard}>
          <Ionicons
            name="location-outline"
            size={40}
            color={colors.textMuted}
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Nenhuma campanha encontrada</Text>
          <Text style={styles.emptySubtitle}>
            Não encontramos campanhas para os filtros de cidade e categoria selecionados.
          </Text>
          <Button
            title="Limpar Todos os Filtros"
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={clearAllFilters}
            style={styles.resetButton}
          />
        </Card>
      ) : (
        <View style={styles.cardsList}>
          {filteredCampaigns.map((campaign) => {
            const progressRatio = Math.min(
              campaign.raisedAmount / campaign.goalAmount,
              1
            );
            const percentage = Math.round(
              (campaign.raisedAmount / campaign.goalAmount) * 100
            );
            const isSaved = savedIds.includes(campaign.id);

            return (
              <Card
                key={campaign.id}
                variant="elevated"
                padding="xxs"
                onPress={() => openCampaignDetails(campaign)}
                style={styles.campaignCard}
              >
                {/* Cover Image & Badges Overlay */}
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: campaign.imageUri }}
                    style={styles.coverImage}
                  />
                  <View style={styles.imageOverlayTop}>
                    <View style={styles.badgesGroup}>
                      <Badge label={campaign.category} variant="primary" />
                      {campaign.isUrgent && (
                        <Badge
                          label="Urgente"
                          variant="error"
                          style={styles.urgentBadge}
                        />
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={() => toggleSaveCampaign(campaign.id)}
                      style={styles.bookmarkBtn}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={18}
                        color={isSaved ? colors.primary : colors.text}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Card Body */}
                <View style={styles.cardBody}>
                  {/* Organizer & Location (Touchable to go directly to Institution Profile) */}
                  <View style={styles.organizerRow}>
                    <TouchableOpacity
                      style={styles.organizerProfileTrigger}
                      activeOpacity={0.75}
                      onPress={() =>
                        navigation.navigate('InstitutionProfile', {
                          institutionSlug:
                            campaign.institutionSlug || campaign.organizer,
                          fromCampaignId: campaign.id,
                        })
                      }
                    >
                      <Avatar name={campaign.organizer} size="sm" />
                      <View style={styles.organizerInfo}>
                        <View style={styles.organizerNameRow}>
                          <Text style={styles.organizerName} numberOfLines={1}>
                            {campaign.organizer}
                          </Text>
                          {campaign.verified && (
                            <Ionicons
                              name="checkmark-circle"
                              size={15}
                              color={colors.primary}
                              style={styles.verifiedIcon}
                            />
                          )}
                        </View>
                        <View style={styles.locationRow}>
                          <Ionicons
                            name="location"
                            size={13}
                            color={colors.primary}
                          />
                          <Text style={styles.locationText}>
                            {campaign.location} • Ver ONG
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>

                    <Badge
                      label={`${campaign.updates.length} atualizações`}
                      variant="secondary"
                    />
                  </View>

                  {/* Title & Description */}
                  <Text style={styles.campaignTitle}>{campaign.title}</Text>
                  <Text style={styles.campaignDescription} numberOfLines={3}>
                    {campaign.description}
                  </Text>

                  {/* Progress Section */}
                  <View style={styles.progressSection}>
                    <View style={styles.amountsRow}>
                      <View>
                        <Text style={styles.raisedLabel}>Arrecadado</Text>
                        <Text style={styles.raisedValue}>
                          {formatCurrency(campaign.raisedAmount)}
                        </Text>
                      </View>
                      <View style={styles.goalRight}>
                        <Text style={styles.goalLabel}>
                          Meta: {formatCurrency(campaign.goalAmount)}
                        </Text>
                        <Text style={styles.percentageValue}>{percentage}%</Text>
                      </View>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressBarTrack}>
                      <View
                        style={[
                          styles.progressBarFill,
                          { width: `${progressRatio * 100}%` },
                          percentage >= 80 && { backgroundColor: colors.success },
                        ]}
                      />
                    </View>

                    {/* Meta Stats (Donors & Days Left) */}
                    <View style={styles.statsFooterRow}>
                      <View style={styles.metaStat}>
                        <Ionicons
                          name="people-outline"
                          size={15}
                          color={colors.textSecondary}
                        />
                        <Text style={styles.metaStatText}>
                          {campaign.donorsCount} doadores
                        </Text>
                      </View>

                      <View style={styles.metaStat}>
                        <Ionicons
                          name="time-outline"
                          size={15}
                          color={
                            campaign.daysLeft <= 5
                              ? colors.error
                              : colors.textSecondary
                          }
                        />
                        <Text
                          style={[
                            styles.metaStatText,
                            campaign.daysLeft <= 5 && {
                              color: colors.error,
                              fontWeight: '600',
                            },
                          ]}
                        >
                          Restam {campaign.daysLeft} dias
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.actionsRow}>
                    <View style={styles.donateBtnWrapper}>
                      <Button
                        title="Ver Detalhes & Doar"
                        variant="primary"
                        size="md"
                        leftIcon="heart"
                        rightIcon="arrow-forward"
                        onPress={() => openCampaignDetails(campaign)}
                      />
                    </View>

                    <TouchableOpacity
                      style={styles.shareBtn}
                      activeOpacity={0.75}
                      onPress={() =>
                        Alert.alert(
                          'Compartilhar Campanha',
                          `Link da campanha "${campaign.title}" pronto para compartilhar!`
                        )
                      }
                    >
                      <Ionicons
                        name="share-social-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* Modal de Seleção de Cidade */}
      <Modal
        visible={isCityModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCityModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Cidade</Text>
              <TouchableOpacity
                onPress={() => setIsCityModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              placeholder="Digite o nome da cidade ou UF..."
              leftIcon="search-outline"
              value={citySearchQuery}
              onChangeText={setCitySearchQuery}
              containerStyle={styles.modalSearchInput}
            />

            <ScrollView style={styles.modalCityList} showsVerticalScrollIndicator={false}>
              {filteredModalCities.map(({ city, count }) => {
                const isSelected = selectedCity === city;
                return (
                  <TouchableOpacity
                    key={city}
                    style={[
                      styles.modalCityItem,
                      isSelected && styles.modalCityItemActive,
                    ]}
                    onPress={() => {
                      setSelectedCity(city);
                      setIsCityModalOpen(false);
                    }}
                  >
                    <View style={styles.modalCityLeft}>
                      <Ionicons
                        name={
                          city === ALL_CITIES_OPTION
                            ? 'earth-outline'
                            : 'location-outline'
                        }
                        size={20}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.modalCityText,
                          isSelected && styles.modalCityTextActive,
                        ]}
                      >
                        {city}
                      </Text>
                    </View>
                    <Badge
                      label={`${count} ${count === 1 ? 'campanha' : 'campanhas'}`}
                      variant={isSelected ? 'primary' : 'neutral'}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stateCard: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  stateText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  retryButton: {
    marginTop: spacing.sm,
  },
  searchContainer: {
    marginBottom: spacing.sm,
  },
  cityFilterSection: {
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cityHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  cityLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  citySectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  cityModalTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cityModalTriggerText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginRight: 2,
  },
  cityChipsScroll: {
    paddingVertical: 2,
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: spacing.xs,
  },
  cityChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  cityChipIcon: {
    marginRight: 4,
  },
  cityChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  cityChipTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  cityCountBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  cityCountBadgeActive: {
    backgroundColor: colors.primary,
  },
  cityCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  cityCountTextActive: {
    color: colors.textInverse,
  },
  filtersSection: {
    marginBottom: spacing.md,
  },
  chipsScrollContent: {
    paddingVertical: spacing.xxs,
    gap: spacing.xs,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.xs,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipIcon: {
    marginRight: 6,
  },
  filterChipText: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },
  sortRow: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  resultsCount: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sortPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sortPill: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSecondary,
  },
  sortPillActive: {
    backgroundColor: colors.primarySoft,
  },
  sortPillText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sortPillTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  cardsList: {
    flexDirection: 'column',
  },
  campaignCard: {
    marginBottom: spacing.md,
    overflow: 'hidden',
    padding: 0,
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 175,
    backgroundColor: colors.surfaceSecondary,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlayTop: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  urgentBadge: {
    marginLeft: spacing.xs,
  },
  bookmarkBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: spacing.md,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  organizerProfileTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  organizerInfo: {
    flex: 1,
    marginLeft: spacing.xs,
    marginRight: spacing.xs,
  },
  organizerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  organizerName: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  locationText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 3,
  },
  campaignTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  campaignDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  progressSection: {
    backgroundColor: colors.background,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: spacing.md,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.xs,
  },
  raisedLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  raisedValue: {
    ...typography.h2,
    color: colors.primary,
  },
  goalRight: {
    alignItems: 'flex-end',
  },
  goalLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  percentageValue: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  progressBarTrack: {
    width: '100%',
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  statsFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaStatText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  donateBtnWrapper: {
    flex: 1,
    marginRight: spacing.xs,
  },
  shareBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  emptyIcon: {
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.xxs,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  resetButton: {
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    maxHeight: '80%',
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    ...typography.h2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalSearchInput: {
    marginBottom: spacing.sm,
  },
  modalCityList: {
    maxHeight: 320,
  },
  modalCityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  modalCityItemActive: {
    backgroundColor: colors.primarySoft,
  },
  modalCityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalCityText: {
    ...typography.body,
    marginLeft: spacing.xs,
    color: colors.text,
  },
  modalCityTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
