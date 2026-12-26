import Foundation
import Vision
import SoundAnalysis

func emit(_ item: [String:Any]) {
    if let data = try? JSONSerialization.data(withJSONObject:item) {
        print(String(decoding:data, as:UTF8.self))
    }
}
final class Sounds: NSObject, SNResultsObserving {
    func request(_ request: SNRequest, didProduce result: SNResult) {
        guard let r = result as? SNClassificationResult else { return }
        let tags = r.classifications.prefix(5).filter{$0.confidence > 0.11}.map {
            ["type":$0.identifier, "score":Int($0.confidence*100)] as [String: Any]
        }
        emit(["time":r.timeRange.start.seconds,"tags":tags])
    }
    func request(_ request: SNRequest, didFailWithError error: Error) { emit(["error":error.localizedDescription]) }
}
let args=CommandLine.arguments
if args[1] == "audio" {
    let file=try SNAudioFileAnalyzer(url: URL(fileURLWithPath:args[2]))
    let request=try SNClassifySoundRequest(classifierIdentifier:.version1)
    request.overlapFactor=0.1
    let observer=Sounds()
    try file.add(request, withObserver:observer)
    file.analyze()
} else {
    for path in args.dropFirst(2) {
        try autoreleasepool {
            let handler=VNImageRequestHandler(url:URL(fileURLWithPath:path))
            let text=VNRecognizeTextRequest()
            text.recognitionLanguages=["zh-Hans","en-US"]
            text.usesLanguageCorrection=false
            let qr=VNDetectBarcodesRequest()
            qr.symbologies=[.qr]
            try handler.perform([text,qr])
            let lines=(text.results ?? []).compactMap{$0.topCandidates(1).first?.string}
            let codes=(qr.results ?? []).compactMap{$0.payloadStringValue}.filter{$0.hasPrefix("https://")}
            emit(["frame":path,"lines":lines+codes])
        }
    }
}
