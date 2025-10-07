package com.dealhawk.app.network

import org.simpleframework.xml.core.Persister
import retrofit2.Retrofit
import retrofit2.converter.simplexml.SimpleXmlConverterFactory

object RetrofitClient {

    private const val BASE_URL = "https://rss.keepa.com/"

    val instance: KeepaApiService by lazy {
        val retrofit = Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(SimpleXmlConverterFactory.create(Persister()))
            .build()
        retrofit.create(KeepaApiService::class.java)
    }
}