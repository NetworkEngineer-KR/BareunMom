# 웹 화면에서 이름으로 부르는 메서드는 지우거나 이름을 바꾸지 않는다
-keepclassmembers class com.yeomin.bareunmom.** {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
