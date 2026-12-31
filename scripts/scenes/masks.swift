// Cuts people and foreground objects out of photos with Apple's Vision framework (macOS 14+).
// Usage: swift scripts/scenes/masks.swift <out-dir> <photo.png>...
// Writes <name>-person.png and <name>-object.png, each from the photo as it is and with lifted shadows.
import CoreImage
import Vision

let context = CIContext()
let gray = CGColorSpaceCreateDeviceGray()
let arguments = CommandLine.arguments.dropFirst()
guard let out = arguments.first else { fatalError("Usage: masks.swift <out-dir> <photo.png>...") }

func write(_ buffer: CVPixelBuffer, _ name: String) throws {
  try context.writePNGRepresentation(
    of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: "\(out)/\(name).png"),
    format: .L8, colorSpace: gray)
}

for file in arguments.dropFirst() {
  let url = URL(fileURLWithPath: file)
  let name = url.deletingPathExtension().lastPathComponent
  guard let photo = CIImage(contentsOf: url) else { continue }
  // Most of these photos are too dark for the matting networks, so try a brighter copy as well.
  let lifted = photo
    .applyingFilter("CIHighlightShadowAdjust", parameters: ["inputShadowAmount": 0.7])
    .applyingFilter("CIExposureAdjust", parameters: ["inputEV": 0.8])
  for (suffix, image) in [("", photo), ("-lifted", lifted)] {
    let handler = VNImageRequestHandler(ciImage: image)
    let person = VNGeneratePersonSegmentationRequest()
    person.qualityLevel = .accurate
    person.outputPixelFormat = kCVPixelFormatType_OneComponent8
    let object = VNGenerateForegroundInstanceMaskRequest()
    try? handler.perform([person])
    try? handler.perform([object])
    if let result = person.results?.first {
      try write(result.pixelBuffer, "\(name)-person\(suffix)")
    }
    if let result = object.results?.first {
      let mask = try result.generateScaledMaskForImage(
        forInstances: result.allInstances, from: handler)
      try write(mask, "\(name)-object\(suffix)")
    }
  }
}
