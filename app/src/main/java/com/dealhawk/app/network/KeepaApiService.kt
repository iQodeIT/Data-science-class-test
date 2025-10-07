package com.dealhawk.app.network

import com.dealhawk.app.model.RssFeed
import retrofit2.http.GET

interface KeepaApiService {
    @GET("33bep49su7j10s04816qcsbte1qv2hmv")
    suspend fun getDeals(): RssFeed
}