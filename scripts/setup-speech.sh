#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p web/.workbench/engine
cd web/.workbench/engine
sdk=/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk
if [ -d "$sdk" ]; then export SDKROOT="$sdk"; else export SDKROOT="$(xcrun --show-sdk-path)"; fi
swiftc -sdk "$SDKROOT" -O ../../studio/Inspect.swift -o inspect
export PATH="$PWD/tools/cmake/data/bin:$PATH"
if [ ! -x whisper-cli ]; then
  if ! command -v cmake > /dev/null; then
    python3 -m pip install --disable-pip-version-check --target ./tools cmake==4.1.2
    export PATH="$PWD/tools/cmake/data/bin:$PATH"
  fi
  test -s whisper.tar.gz || curl --fail --location --retry 2 --silent --show-error 'https://codeload.github.com/ggml-org/whisper.cpp/tar.gz/refs/tags/v1.9.6' -o whisper.tar.gz
  mkdir -p source
  tar -xzf whisper.tar.gz --strip-components=1 -C source
  cmake --fresh -DCMAKE_OSX_SYSROOT="$SDKROOT" -S source -B build -DBUILD_SHARED_LIBS=OFF -DWHISPER_BUILD_TESTS=OFF -DGGML_METAL=OFF -DGGML_OPENMP=OFF -DCMAKE_BUILD_TYPE=Release
  cmake --build build --config Release --target whisper-cli -j 5
  cp build/bin/whisper-cli .
  cp source/LICENSE whisper-license.txt
fi
if [ ! -f small.bin ]; then
  curl --fail --location --retry 2 --silent --show-error 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin' -o small.part
  echo 'ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb  small.part' | shasum -a 256 -c -
  mv small.part small.bin
fi
