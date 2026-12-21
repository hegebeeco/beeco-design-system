export function useUiLabels() {
  /*
   * beeco registry – a registry-elemek beépített, képernyőolvasónak szóló feliratai.
   * A projekt felülírhatja (pl. i18n-ből: `const { t } = useTranslation(); return { close: t('shared.close') };`).
   * Vigyázz: a `shadcn add --overwrite` ezt a fájlt is visszaírja – utána állítsd vissza a saját változatodat.
   */
  return { close: 'Bezárás' };
}
