import { useState } from "react";
import { toast } from "sonner";
import { type ErrorHoundClientError } from "@/lib/errors";
import { useLinkedProviders, useLinkProvider, useUnlinkProvider } from "@/features/auth/queries.oauth";
import { useAuthStore } from "@/stores/auth.store";

export function useLinkedAccounts() {
  const [linkingProvider, setLinkingProvider] = useState<string | null>(null);
  const [unlinkingProvider, setUnlinkingProvider] = useState<string | null>(null);
  const [pendingUnlinkProvider, setPendingUnlinkProvider] = useState<string | null>(null);
  const [showSetPasswordDialog, setShowSetPasswordDialog] = useState(false);

  const { user } = useAuthStore();
  const { data: linkedProviders, isLoading } = useLinkedProviders();
  const linkProviderMutation = useLinkProvider();
  const unlinkProviderMutation = useUnlinkProvider();

  const isProviderLinked = (providerId: string) =>
    linkedProviders?.some((p) => p.provider.toLowerCase() === providerId.toLowerCase());

  const getLinkedProviderInfo = (providerId: string) =>
    linkedProviders?.find((p) => p.provider.toLowerCase() === providerId.toLowerCase());

  const handleLinkProvider = async (providerId: string) => {
    setLinkingProvider(providerId);
    try {
      await linkProviderMutation.mutateAsync(providerId);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || `Failed to link ${providerId} account`);
      setLinkingProvider(null);
    }
  };

  const handleUnlinkProvider = async (providerId: string) => {
    const linkedCount = linkedProviders?.length ?? 0;
    if (!user?.hasPassword && linkedCount <= 1) {
      setPendingUnlinkProvider(providerId);
      setShowSetPasswordDialog(true);
      return;
    }

    setUnlinkingProvider(providerId);
    try {
      await unlinkProviderMutation.mutateAsync(providerId);
      toast.success(`${providerId.charAt(0).toUpperCase() + providerId.slice(1)} account unlinked`);
    } catch (error) {
      const ehError = error as ErrorHoundClientError;
      toast.error(ehError.message || `Failed to unlink ${providerId} account`);
    } finally {
      setUnlinkingProvider(null);
    }
  };

  const handlePasswordSetSuccess = async () => {
    setShowSetPasswordDialog(false);
    if (pendingUnlinkProvider) {
      const provider = pendingUnlinkProvider;
      setPendingUnlinkProvider(null);
      // Directly unlink without re-checking hasPassword (store may not be updated yet)
      setUnlinkingProvider(provider);
      try {
        await unlinkProviderMutation.mutateAsync(provider);
        toast.success(`${provider.charAt(0).toUpperCase() + provider.slice(1)} account unlinked`);
      } catch (error) {
        const ehError = error as ErrorHoundClientError;
        toast.error(ehError.message || `Failed to unlink ${provider} account`);
      } finally {
        setUnlinkingProvider(null);
      }
    }
  };

  const handleSetPasswordDialogClose = () => {
    setShowSetPasswordDialog(false);
    setPendingUnlinkProvider(null);
  };

  return {
    linkedProviders,
    isLoading,
    linkingProvider,
    unlinkingProvider,
    isProviderLinked,
    getLinkedProviderInfo,
    handleLinkProvider,
    handleUnlinkProvider,
    showSetPasswordDialog,
    handlePasswordSetSuccess,
    handleSetPasswordDialogClose,
  };
}
