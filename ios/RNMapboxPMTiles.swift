import Foundation

@objc(RNMapboxPMTiles)
final class RNMapboxPMTiles: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc(install:)
  func install(_ directory: String) {
    PMTilesInterceptor.shared.install(directory: URL(fileURLWithPath: directory))
  }

  @objc(getInfo:resolver:rejecter:)
  func getInfo(
    _ name: String,
    resolver resolve: @escaping (Any?) -> Void,
    rejecter reject: @escaping (String?, String?, Error?) -> Void
  ) {
    guard let archive = PMTilesInterceptor.shared.archive(named: name) else {
      reject("E_PMTILES_NOT_FOUND", "No readable PMTiles v3 file named \(name).pmtiles in the installed folder", nil)
      return
    }
    resolve([
      "tileType": archive.tileTypeName,
      "minZoom": Int(archive.minZoom),
      "maxZoom": Int(archive.maxZoom),
      "bounds": archive.bounds,
      "center": archive.center,
      "centerZoom": Int(archive.centerZoom),
      "metadata": archive.metadata().map { $0 as Any } ?? NSNull(),
    ])
  }
}
