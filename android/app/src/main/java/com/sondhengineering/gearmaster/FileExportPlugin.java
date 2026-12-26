package com.sondhengineering.gearmaster;

import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

@CapacitorPlugin(name = "FileExport")
public class FileExportPlugin extends Plugin {
    @PluginMethod
    public void shareFile(PluginCall call) {
        String rawFileName = call.getString("fileName");
        String base64 = call.getString("base64");
        String mimeType = call.getString(
            "mimeType",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        if (rawFileName == null || rawFileName.trim().isEmpty() || base64 == null || base64.isEmpty()) {
            call.reject("Missing fileName or base64 data.");
            return;
        }

        String safeFileName = new File(rawFileName).getName();
        if (safeFileName.isEmpty()) {
            call.reject("Invalid fileName.");
            return;
        }

        try {
            byte[] data = Base64.decode(base64, Base64.DEFAULT);
            File outFile = new File(getContext().getCacheDir(), safeFileName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(data);
                fos.flush();
            }

            Uri contentUri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                outFile
            );

            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType(mimeType);
            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            Intent chooser = Intent.createChooser(shareIntent, "Export " + safeFileName);
            getActivity().runOnUiThread(() -> {
                try {
                    getActivity().startActivity(chooser);
                    call.resolve();
                } catch (Exception e) {
                    call.reject("Failed to open share sheet: " + e.getMessage());
                }
            });
        } catch (Exception e) {
            call.reject("Failed to export file: " + e.getMessage());
        }
    }
}
