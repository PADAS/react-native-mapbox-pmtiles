package org.earthranger.pmtiles

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File

class RNMapboxPMTilesModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName() = NAME

  @ReactMethod
  fun install(directory: String) {
    PMTilesInterceptor.install(File(directory))
  }

  @ReactMethod
  fun getInfo(name: String, promise: Promise) {
    val archive = PMTilesInterceptor.archive(name)
    if (archive == null) {
      promise.reject("E_PMTILES_NOT_FOUND", "No readable PMTiles v3 file named $name.pmtiles in the installed folder")
      return
    }
    val info = Arguments.createMap().apply {
      putString("tileType", archive.tileTypeName)
      putInt("minZoom", archive.minZoom)
      putInt("maxZoom", archive.maxZoom)
      putArray("bounds", Arguments.createArray().apply { archive.bounds.forEach { pushDouble(it) } })
      putArray("center", Arguments.createArray().apply { archive.center.forEach { pushDouble(it) } })
      putInt("centerZoom", archive.centerZoom)
      val metadata = archive.metadata()
      if (metadata == null) putNull("metadata") else putString("metadata", metadata)
    }
    promise.resolve(info)
  }

  companion object {
    const val NAME = "RNMapboxPMTiles"
  }
}
