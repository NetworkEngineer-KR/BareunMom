import java.util.Properties

plugins {
    id("com.android.application")
}

// 서명 정보는 저장소에 올리지 않는 keystore.properties 에서 읽는다. docs/RELEASE.md 참고
val keystoreFile = rootProject.file("keystore.properties")
val keystore = Properties().apply {
    if (keystoreFile.exists()) keystoreFile.inputStream().use { load(it) }
}

android {
    namespace = "com.yeomin.bareunmom"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.yeomin.bareunmom"   // 스토어에 처음 올린 뒤에는 바꿀 수 없습니다.
        minSdk = 24
        targetSdk = 36
        versionCode = 7
        versionName = "1.6.0"
    }

    signingConfigs {
        if (keystoreFile.exists()) {
            create("release") {
                storeFile = rootProject.file(keystore.getProperty("storeFile"))
                storePassword = keystore.getProperty("storePassword")
                keyAlias = keystore.getProperty("keyAlias")
                keyPassword = keystore.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (keystoreFile.exists()) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
