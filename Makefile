# Makefile for Narraplus Comics (Expo + EAS)

# Variables
PLATFORM ?= android   # default: all platforms
PROFILE ?= development # default build profile

# 🔹 Run Expo locally
start:
	npx expo start

android:
	npx expo start --android

ios:
	npx expo start --ios

web:
	npx expo start --web

# 🔹 EAS builds
build-dev:
	eas build --platform $(PLATFORM) --profile development

run-ios-device:
	npx expo run:ios --device

run-android-device:
	npx expo run:android --device

build-dev-ios:
	eas build --platform ios --profile development-simulator

build-preview:
	eas build --platform $(PLATFORM) --profile preview

build-android:
	eas build --platform android --profile production

build-ios:
	npx expo prebuild --platform ios && eas build --platform ios --profile production

# 🔹 Submissions
submit-android:
	eas submit -p android --latest

submit-ios:
	eas submit -p ios

# 🔹 Updates (OTA)
update-prod-android:
	eas update --platform android --branch production --message "New production update"

update-prod-ios:
	eas update --platform ios --branch production --message "New production update"

update-dev:
	eas update --branch development --message "New dev update"

update-preview:
	eas update --branch preview --message "New preview update"

# 🔹 Credentials
sync-credentials:
	eas credentials sync --all

# 🔹 Clean node_modules & reset project
clean:
	rm -rf node_modules && pnpm install

reset:
	npx expo start -c
