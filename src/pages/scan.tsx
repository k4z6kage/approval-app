<![CDATA[
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { MobileHeader } from "@/components/MobileHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import { checkInService } from "@/services/checkInService";
import { useToast } from "@/hooks/use-toast";

export default function ScanPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = async () => {
    if (!qrCode.trim()) {
      toast({
        title: "Error",
        description: "Masukkan kode QR terlebih dahulu",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      setResult(null);
      
      const checkInResult = await checkInService.checkInParticipant(qrCode);
      
      setResult({
        success: true,
        participant: checkInResult.participant,
      });

      toast({
        title: "Check-in Berhasil",
        description: `${checkInResult.participant.name} telah check-in`,
      });

      setQrCode("");
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message,
      });

      toast({
        title: "Check-in Gagal",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileHeader title="Scan QR Check-in" showNotifications={false} />

      <div className="p-4 space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-center py-8">
              <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center">
                <QrCode className="h-24 w-24 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-2">
              <Input
                placeholder="Masukkan atau scan kode QR"
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleScan()}
              />
              <p className="text-xs text-muted-foreground text-center">
                Scan QR code dari tiket peserta atau masukkan manual
              </p>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleScan}
              disabled={loading}
            >
              <QrCode className="h-4 w-4 mr-2" />
              {loading ? "Memproses..." : "Check-in"}
            </Button>
          </CardContent>
        </Card>

        {result && (
          <Card className={result.success ? "border-accent" : "border-destructive"}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                {result.success ? (
                  <CheckCircle className="h-8 w-8 text-accent" />
                ) : (
                  <XCircle className="h-8 w-8 text-destructive" />
                )}
                <div>
                  <h3 className="font-heading font-semibold">
                    {result.success ? "Check-in Berhasil" : "Check-in Gagal"}
                  </h3>
                  {result.success && result.participant && (
                    <div className="text-sm text-muted-foreground mt-1">
                      <p className="font-medium text-foreground">{result.participant.name}</p>
                      <p>{result.participant.email}</p>
                    </div>
                  )}
                  {!result.success && (
                    <p className="text-sm text-destructive">{result.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
</![CDATA[>>