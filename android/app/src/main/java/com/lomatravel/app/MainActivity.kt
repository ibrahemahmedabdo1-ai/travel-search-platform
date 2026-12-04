package com.lomatravel.app

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import com.lomatravel.app.ui.LomaApp
import com.lomatravel.app.ui.MainViewModel
import com.lomatravel.app.ui.theme.LomaTheme

class MainActivity : AppCompatActivity() {
    private val vm: MainViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { LomaTheme { LomaApp(vm) } }
    }
}
