import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { deleteEcomahApiKey, ECOMAH_SETTING_KEY, saveEcomahApiKey } from "@/lib/ecomahSettings";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Check, Eye, EyeOff, Save, Loader2, Settings, MessageSquare,
  Wallet, Send, Trash2, RefreshCw,
} from "lucide-react";

export function SmsApiDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [savingKeys, setSavingKeys] = useState(false);
  const [editingKeys, setEditingKeys] = useState(false);
  const [checkingBalance, setCheckingBalance] = useState(false);
  const [balance, setBalance] = useState<any>(null);

  // Test SMS
  const [testNumber, setTestNumber] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const { data: savedKey, isLoading } = useQuery({
    queryKey: ["app-settings-ecomah"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", ECOMAH_SETTING_KEY)
        .maybeSingle();
      if (error) throw error;
      return data?.value || "";
    },
  });

  const hasKeys = !!savedKey;

  const startEditing = () => {
    setEditingKeys(true);
    setApiKey(savedKey || "");
  };

  const handleSaveKeys = async () => {
    if (!apiKey.trim()) {
      toast.error(t("API Key প্রয়োজন", "API Key is required"));
      return;
    }
    setSavingKeys(true);
    try {
      await saveEcomahApiKey(apiKey);
      queryClient.invalidateQueries({ queryKey: ["app-settings-ecomah"] });
      queryClient.invalidateQueries({ queryKey: ["ecomah-status"] });
      toast.success(t("E-COMAH API কনফিগার হয়েছে", "E-COMAH API configured"));
      setApiKey("");
      setEditingKeys(false);
    } catch {
      toast.error(t("সেভ ব্যর্থ", "Save failed"));
    } finally {
      setSavingKeys(false);
    }
  };

  const handleDeleteKeys = async () => {
    try {
      await deleteEcomahApiKey();
      queryClient.invalidateQueries({ queryKey: ["app-settings-ecomah"] });
      queryClient.invalidateQueries({ queryKey: ["ecomah-status"] });
      toast.success(t("API Key ডিলিট হয়েছে", "API Key deleted"));
      setBalance(null);
    } catch {
      toast.error(t("ডিলিট ব্যর্থ", "Delete failed"));
    }
  };

  const handleCheckBalance = async () => {
    setCheckingBalance(true);
    setBalance(null);
    try {
      const { data, error } = await supabase.functions.invoke("sms-api", {
        body: { action: "check_balance" },
      });
      if (error) throw error;
      setBalance(data?.balance);
    } catch {
      toast.error(t("ব্যালেন্স চেক ব্যর্থ", "Balance check failed"));
    } finally {
      setCheckingBalance(false);
    }
  };

  const handleSendTest = async () => {
    if (!testNumber.trim() || !testMessage.trim()) {
      toast.error(t("নম্বর ও মেসেজ প্রয়োজন", "Number and message required"));
      return;
    }
    setSendingTest(true);
    setTestResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("sms-api", {
        body: { action: "send_sms", number: testNumber, message: testMessage },
      });
      if (error) throw error;
      setTestResult(data?.result);
      if (data?.success) {
        toast.success(t("SMS পাঠানো হয়েছে!", "SMS sent successfully!"));
      } else {
        toast.error(`Error: ${data?.result?.msg || JSON.stringify(data?.result)}`);
      }
    } catch {
      toast.error(t("SMS পাঠানো ব্যর্থ", "Failed to send SMS"));
    } finally {
      setSendingTest(false);
    }
  };

  const maskValue = (val: string) => {
    if (!val) return "";
    if (val.length <= 8) return "••••••••";
    return val.substring(0, 4) + "••••" + val.substring(val.length - 4);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            {t("E-COMAH SMS API", "E-COMAH SMS API")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : null}

          {/* Configured View */}
          {hasKeys && !editingKeys ? (
            <div className="space-y-3">
              <div className="p-3 rounded-lg border bg-primary/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">
                      {t("E-COMAH API কনফিগার করা আছে", "E-COMAH API configured")}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={startEditing} className="gap-1.5">
                      <Settings className="w-3.5 h-3.5" />
                      {t("এডিট", "Edit")}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDeleteKeys} className="gap-1.5 text-destructive hover:text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  API Key: {maskValue(savedKey || "")}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                {hasKeys ? t("API Key এডিট", "Edit API Key") : t("API Key যোগ করুন", "Add API Key")}
              </Label>
              <div className="relative">
                <Input
                  type={showApiKey ? "text" : "password"}
                  placeholder="E-COMAH API Key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="pr-9"
                />
                <button
                  type="button"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("E-COMAH API Key দিয়ে SMS এবং Fraud Checker উভয়ই কাজ করবে", "Single E-COMAH API Key powers both SMS and Fraud Checker")}
              </p>
              <div className="flex gap-2">
                <Button onClick={handleSaveKeys} disabled={savingKeys} size="sm" className="gap-1.5">
                  <Save className="w-3.5 h-3.5" />
                  {savingKeys ? t("সেভ হচ্ছে...", "Saving...") : t("সেভ করুন", "Save")}
                </Button>
                {hasKeys && (
                  <Button variant="ghost" size="sm" onClick={() => { setEditingKeys(false); setApiKey(""); }}>
                    {t("বাতিল", "Cancel")}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Balance Check */}
          {hasKeys && (
            <div className="space-y-3 border-t pt-4">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                {t("ক্রেডিট ব্যালেন্স", "Credit Balance")}
              </Label>
              <Button variant="outline" size="sm" onClick={handleCheckBalance} disabled={checkingBalance} className="gap-1.5">
                <RefreshCw className={`w-3.5 h-3.5 ${checkingBalance ? "animate-spin" : ""}`} />
                {t("ব্যালেন্স চেক", "Check Balance")}
              </Button>
              {balance && (
                <div className="rounded-lg border bg-card p-4 space-y-3">
                  {balance.success ? (
                    <>
                      <div className="flex items-center gap-2 text-sm font-medium text-primary">
                        <Check className="w-4 h-4" />
                        {balance.label || t("সংযুক্ত", "Connected")}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {/* SMS Credits */}
                        {balance.sms && (
                          <div className="rounded-lg border p-3 space-y-2">
                            <p className="text-xs font-semibold text-foreground flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" /> SMS
                            </p>
                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <div>
                                <p className="text-sm font-bold text-primary">{balance.sms.remaining}</p>
                                <p className="text-[9px] text-muted-foreground">{t("বাকি", "Left")}</p>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{balance.sms.used}</p>
                                <p className="text-[9px] text-muted-foreground">{t("ব্যবহৃত", "Used")}</p>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{balance.sms.limit}</p>
                                <p className="text-[9px] text-muted-foreground">{t("মোট", "Total")}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        {/* Fraud Credits */}
                        {balance.fraud && (
                          <div className="rounded-lg border p-3 space-y-2">
                            <p className="text-xs font-semibold text-foreground flex items-center gap-1">
                              🛡️ Fraud Check
                            </p>
                            <div className="grid grid-cols-3 gap-1.5 text-center">
                              <div>
                                <p className="text-sm font-bold text-primary">{balance.fraud.remaining}</p>
                                <p className="text-[9px] text-muted-foreground">{t("বাকি", "Left")}</p>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{balance.fraud.used}</p>
                                <p className="text-[9px] text-muted-foreground">{t("ব্যবহৃত", "Used")}</p>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{balance.fraud.limit}</p>
                                <p className="text-[9px] text-muted-foreground">{t("মোট", "Total")}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                      {JSON.stringify(balance, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Test SMS */}
          {hasKeys && (
            <div className="space-y-3 border-t pt-4">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                {t("টেস্ট SMS পাঠান", "Send Test SMS")}
              </Label>
              <div className="space-y-3">
                <Input
                  placeholder={t("মোবাইল নম্বর (01XXXXXXXXX)", "Mobile number (01XXXXXXXXX)")}
                  value={testNumber}
                  onChange={(e) => setTestNumber(e.target.value)}
                />
                <Textarea
                  placeholder={t("মেসেজ লিখুন...", "Type your message...")}
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  rows={3}
                />
                <Button onClick={handleSendTest} disabled={sendingTest} size="sm" className="gap-1.5">
                  <Send className="w-3.5 h-3.5" />
                  {sendingTest ? t("পাঠানো হচ্ছে...", "Sending...") : t("টেস্ট SMS পাঠান", "Send Test SMS")}
                </Button>
                {testResult && (
                  <div className="bg-muted/50 rounded-lg p-3 border">
                    <p className="text-xs font-medium text-foreground mb-1">{t("রেসপন্স", "Response")}</p>
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-muted/50 rounded-lg p-3 border">
            <p className="text-xs font-medium text-foreground mb-1">{t("📋 তথ্য", "📋 Info")}</p>
            <ul className="text-xs text-muted-foreground space-y-0.5 list-disc list-inside">
              <li>{t("একটি E-COMAH API Key দিয়ে SMS এবং Fraud Checker উভয়ই চালু হবে", "A single E-COMAH API Key enables both SMS and Fraud Checker")}</li>
              <li>{t("ব্যালেন্স চেক করে SMS ও Fraud Check ক্রেডিট দেখুন", "Check balance to see SMS & Fraud Check credits")}</li>
              <li>{t("ইংরেজি SMS: ১৬০ অক্ষর/পার্ট, বাংলা: ৭০ অক্ষর/পার্ট", "English SMS: 160 chars/part, Bangla: 70 chars/part")}</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
