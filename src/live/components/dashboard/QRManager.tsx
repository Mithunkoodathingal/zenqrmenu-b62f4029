import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Link, useNavigate } from "@live/router-compat";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { QrCode, Plus, Trash2, ExternalLink, Download, Sparkles, Loader2, RotateCcw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@live/components/ui/dialog";
import { useRestaurantProfile, useTables, useCreateTable, useDeleteTable } from "@live/hooks/useRestaurantData";
import { isUnlimitedLimit, useCanAddTable, useSubscription } from "@live/hooks/useSubscription";
import { resolveImageUrl } from "@live/lib/restaurantApi";
import { QRCustomizerPanel } from "./qr/QRCustomizerPanel";
import CustomQRCode, { downloadCustomQR } from "./qr/CustomQRCode";
import { QRFrame } from "./qr/QRFrame";
import { DEFAULT_QR_CONFIG, loadQRConfig, saveQRConfig, type QRCustomConfig } from "./qr/qrConfig";
import ServiceQRHub from "./ServiceQRHub";
import { useBranches } from "@live/context/BranchContext";
import { Building2 } from "lucide-react";

const PUBLISHED_URL = window.location.origin;

const getNextTableNumber = (tables: Array<{ table_number: number | string }>) => {
  const usedNumbers = new Set(
    tables
      .map((table) => Number(table.table_number))
      .filter((tableNumber) => Number.isFinite(tableNumber) && tableNumber > 0),
  );
  let nextTableNumber = 1;
  while (usedNumbers.has(nextTableNumber)) nextTableNumber += 1;
  return nextTableNumber;
};

const QRManager = ({ onFirstQRCreated }: { onFirstQRCreated?: () => void } = {}) => {
  const [config, setConfig] = useState<QRCustomConfig>(() => loadQRConfig());
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");
  const [showFirstQRSuccess, setShowFirstQRSuccess] = useState(false);
  const navigate = useNavigate();
  const { data: profile } = useRestaurantProfile();
  const { data: fetchedTables, isLoading: tablesLoading, isError: tablesError } = useTables();
  const createTableMutation = useCreateTable();
  const deleteTableMutation = useDeleteTable();

  useEffect(() => {
    saveQRConfig(config);
  }, [config]);

  const restaurantLogoUrl = useMemo(() => resolveImageUrl(profile?.logo ?? undefined) ?? null, [profile?.logo]);

  const allTables = fetchedTables ?? [];
  const { data: subscription } = useSubscription();
  const tableLimit = subscription?.table_limit ?? 0;
  const hasLimit = !!subscription?.is_active && !isUnlimitedLimit(tableLimit) && tableLimit > 0;
  const tables = hasLimit ? allTables.slice(0, tableLimit) : allTables;
  const { allowed: canAdd, limit: canAddLimit, reason: tableGateReason } = useCanAddTable(tables.length);
  const showTableUsage = hasLimit;

  const restaurantId = profile?.slug || profile?.id?.toString() || "";
  const restaurantName = profile?.name || "Restaurant";

  const getMenuUrl = (tableId: number) => `${PUBLISHED_URL}/menu/${tableId}`;

  const showBranchName = (tableId: number) => {
    const b = allTables.find((t) => t.id === tableId)?.branch_name;
    return b ? `-${b.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}` : "";
  };
  const handleDownload = async (tableId: number, tableNumber: string) => {
    try {
    await downloadCustomQR(
      getMenuUrl(tableId),
      config,
      `${restaurantName}${showBranchName(tableId)}-table-${tableNumber}-qr`,
      restaurantLogoUrl,
    );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not generate this QR code.");
    }
  };

  const firstTableId = tables.length > 0 ? tables[0].id : null;
  // Every table belongs to one branch: its QR opens that branch's menu, prices and availability.
  const { activeBranch, lockedBranch, isMultiBranch, allBranches } = useBranches();
  const targetBranch = lockedBranch ?? activeBranch;
  const showBranch = isMultiBranch || !!lockedBranch;
  const branchTables = showBranch && targetBranch ? allTables.filter((t) => t.branch_id == null || String(t.branch_id) === String(targetBranch.id)) : allTables;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-bold font-heading">Generate QR Codes</h1>
        <div className="flex gap-2">
          {restaurantId && firstTableId && (
            <Link to={`/menu/${firstTableId}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-1" /> Preview
              </Button>
            </Link>
          )}
          <Button
            variant="hero"
            size="sm"
            disabled={createTableMutation.isPending}
            onClick={() => {
              if (!canAdd) {
                setLimitMessage(tableGateReason || `You've reached your limit of ${isUnlimitedLimit(canAddLimit) ? tables.length : canAddLimit} tables on your current plan.`);
                setShowLimitDialog(true);
                return;
              }
              const wasEmpty = allTables.length === 0;
              createTableMutation.mutate({ number: getNextTableNumber(branchTables), branch: showBranch ? targetBranch?.id : undefined }, {
                onSuccess: () => {
                  if (wasEmpty) {
                    setShowFirstQRSuccess(true);
                    onFirstQRCreated?.();
                  }
                },
                onError: (error: any) => {
                  const msg = String(error?.message || "");
                  const displayLimit = isUnlimitedLimit(canAddLimit) ? tables.length : canAddLimit;
                  setLimitMessage(msg || `You've reached your limit of ${displayLimit} tables. Upgrade to add more.`);
                  setShowLimitDialog(true);
                },
              });
            }}
          >
            {createTableMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Plus className="h-4 w-4 mr-1" />
            )}
            Add Table {showTableUsage ? `(${tables.length}/${canAddLimit})` : ""}
          </Button>
        </div>
      </div>

      {showBranch && targetBranch && (
        <Card className="p-3 mb-6 flex items-start gap-2 text-sm bg-secondary/60">
          <Building2 className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
          <p className="min-w-0">
            {allBranches && !lockedBranch ? "Showing tables of all branches. " : <>Showing tables of <strong>{targetBranch.name}</strong>. </>}
            New tables are added to <strong>{targetBranch.name}</strong>, and each QR code opens that branch's own menu.
            {!lockedBranch && " Use the branch picker at the top to switch."}
          </p>
        </Card>
      )}

      {!restaurantId && (
        <Card className="p-5 mb-6 border-destructive/20 bg-destructive/5">
          <p className="text-sm text-muted-foreground">
            Please set up your restaurant profile first in the <strong>Restaurant</strong> tab so QR codes can link to your menu.
          </p>
        </Card>
      )}

      {/* Customizer + live preview */}
      <ServiceQRHub />
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" /> Customize your QR
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfig(DEFAULT_QR_CONFIG)}
              className="text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
            </Button>
          </div>
          <QRCustomizerPanel
            config={config}
            onChange={setConfig}
            restaurantLogoUrl={restaurantLogoUrl}
          />
        </Card>

        <Card className="p-4 flex flex-col items-center justify-center gap-3 h-fit lg:sticky lg:top-4">
          <h3 className="text-sm font-semibold text-muted-foreground">Live preview</h3>
          <QRFrame config={config} size={220}>
            <CustomQRCode
              value={`${PUBLISHED_URL}/menu/preview`}
              size={220}
              config={config}
              logoUrl={restaurantLogoUrl}
            />
          </QRFrame>
          <p className="text-[11px] text-muted-foreground text-center">
            Preview updates instantly. Applies to all table QRs below.
          </p>
        </Card>
      </div>

      {tablesLoading && !tablesError && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading tables...</span>
        </div>
      )}

      {(tablesError || (!tablesLoading && tables.length === 0)) && (
        <Card className="p-5 mb-6 border-muted">
          <p className="text-sm text-muted-foreground">
            {tablesError
              ? "Could not load tables from backend. Use the Add Table button to create QR codes manually."
              : "No tables found. Click Add Table to create QR codes."}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {tables?.map((table) => (
          <Card key={table.id} className="p-4 sm:p-5 text-center transition-all">
            <div className="mx-auto mb-3 sm:mb-4 flex items-center justify-center">
              {restaurantId ? (
                <QRFrame config={config} size={140}>
                  <CustomQRCode
                    value={getMenuUrl(table.id)}
                    size={140}
                    config={config}
                    logoUrl={restaurantLogoUrl}
                  />
                </QRFrame>
              ) : (
                <QrCode className="h-20 w-20 text-muted-foreground" />
              )}
            </div>
            <h3 className="font-semibold mb-1">Table {table.table_number}</h3>
            {showBranch && table.branch_name && (
              <p className="mx-auto mb-1 inline-flex max-w-full items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium">
                <Building2 className="h-3 w-3 shrink-0" /><span className="truncate">{table.branch_name}</span>
              </p>
            )}
            <p className="text-xs text-muted-foreground mb-4">Scan to view {showBranch && table.branch_name ? "this branch's" : ""} menu</p>
            <div className="flex gap-2">
              {restaurantId && (
                <>
                  <Link to={`/menu/${table.id}`} target="_blank" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">Preview</Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={() => handleDownload(table.id, String(table.table_number))}>
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}

              <Button
                variant="outline"
                size="sm"
                disabled={deleteTableMutation.isPending}
                onClick={() => {
                  if (confirm(`Delete Table ${table.table_number}?`)) {
                    deleteTableMutation.mutate(table.id, {
                      onSuccess: () => toast.success(`Table ${table.table_number} deleted`),
                      onError: (err: any) => toast.error(err?.message || "Failed to delete table"),
                    });
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={showLimitDialog} onOpenChange={setShowLimitDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">Table Limit Reached</DialogTitle>
            <DialogDescription className="text-center">
              {limitMessage || "You've reached the table limit on your current plan."}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-center">
            <p className="text-sm font-medium text-foreground mb-1">
              🚀 Unlock more tables & premium features
            </p>
            <p className="text-xs text-muted-foreground">
              Upgrade your plan to add unlimited tables, get priority support, and access advanced analytics.
            </p>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button variant="hero" className="w-full" onClick={() => { setShowLimitDialog(false); navigate("/pricing"); }}>
              Upgrade Now
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => setShowLimitDialog(false)}>
              Maybe Later
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showFirstQRSuccess} onOpenChange={setShowFirstQRSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">🎉 Your First QR is Ready!</DialogTitle>
            <DialogDescription className="text-center">
              You can now place this QR on your table. Want to add more tables{hasLimit ? ` (up to ${canAddLimit} on your current plan)` : ""}, or polish your menu first?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button variant="hero" className="w-full" onClick={() => setShowFirstQRSuccess(false)}>
              Add More Tables
            </Button>
            <Button variant="outline" className="w-full" onClick={() => { setShowFirstQRSuccess(false); navigate("/dashboard?tab=menu"); }}>
              Optimize My Menu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QRManager;
