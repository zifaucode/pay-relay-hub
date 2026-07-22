package com.payrelayhub

import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import java.io.ByteArrayOutputStream

class InstalledAppsModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "InstalledApps"
    }

    private fun getIconBase64(drawable: Drawable): String? {
        try {
            val bitmap: Bitmap = if (drawable is BitmapDrawable && drawable.bitmap != null) {
                drawable.bitmap
            } else {
                val width = if (drawable.intrinsicWidth > 0) drawable.intrinsicWidth else 1
                val height = if (drawable.intrinsicHeight > 0) drawable.intrinsicHeight else 1
                val b = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                val canvas = Canvas(b)
                drawable.setBounds(0, 0, canvas.width, canvas.height)
                drawable.draw(canvas)
                b
            }
            
            val scaledBitmap = Bitmap.createScaledBitmap(bitmap, 96, 96, true)
            val outputStream = ByteArrayOutputStream()
            scaledBitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream)
            val byteArray = outputStream.toByteArray()
            return Base64.encodeToString(byteArray, Base64.NO_WRAP)
        } catch (e: Exception) {
            return null
        }
    }

    @ReactMethod
    fun getApps(promise: Promise) {
        try {
            val pm: PackageManager = reactContext.packageManager
            val apps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
            val array: WritableArray = Arguments.createArray()

            for (app in apps) {
                if (pm.getLaunchIntentForPackage(app.packageName) != null) {
                    val map: WritableMap = Arguments.createMap()
                    map.putString("packageName", app.packageName)
                    map.putString("appName", pm.getApplicationLabel(app).toString())
                    
                    try {
                        val iconDrawable = pm.getApplicationIcon(app.packageName)
                        val iconBase64 = getIconBase64(iconDrawable)
                        if (iconBase64 != null) {
                            map.putString("icon", iconBase64)
                        }
                    } catch (e: Exception) {
                        // ignore icon fetch failure
                    }
                    
                    array.pushMap(map)
                }
            }
            promise.resolve(array)
        } catch (e: Exception) {
            promise.reject("Error", e)
        }
    }
}
