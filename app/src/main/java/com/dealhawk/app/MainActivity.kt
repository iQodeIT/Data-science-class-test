package com.dealhawk.app

import androidx.appcompat.app.AppCompatActivity
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.dealhawk.app.adapter.DealsAdapter
import com.dealhawk.app.databinding.ActivityMainBinding
import com.dealhawk.app.model.Deal
import com.dealhawk.app.model.RssItem
import com.dealhawk.app.network.RetrofitClient
import kotlinx.coroutines.launch
import java.util.regex.Pattern

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var dealsAdapter: DealsAdapter
    private val affiliateTag = "yourtag-20" // This should be kept private and not accessible to users

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setSupportActionBar(binding.toolbar)

        setupRecyclerView()
        setupSwipeToRefresh()
        fetchDeals()
    }

    private fun setupSwipeToRefresh() {
        binding.swipeRefreshLayout.setOnRefreshListener {
            fetchDeals()
        }
    }

    private fun setupRecyclerView() {
        dealsAdapter = DealsAdapter(emptyList())
        binding.dealsRecyclerView.apply {
            layoutManager = LinearLayoutManager(this@MainActivity)
            adapter = dealsAdapter
        }
    }

    private fun fetchDeals() {
        binding.progressBar.visibility = View.VISIBLE
        lifecycleScope.launch {
            try {
                val rssFeed = RetrofitClient.instance.getDeals()
                val deals = rssFeed.channel?.items?.mapNotNull { parseDealFromRssItem(it) } ?: emptyList()
                updateUI(deals)
            } catch (e: Exception) {
                e.printStackTrace()
                showError("Failed to load deals: ${e.message}")
            } finally {
                binding.progressBar.visibility = View.GONE
                binding.swipeRefreshLayout.isRefreshing = false
            }
        }
    }

    private fun parseDealFromRssItem(item: RssItem): Deal? {
        val title = item.title ?: return null
        val link = item.link?.plus("&tag=$affiliateTag") ?: return null
        val description = item.description ?: return null

        val imageUrl = extractImageUrl(description)
        val (price, discount) = extractPriceAndDiscount(description)

        return Deal(title, link, imageUrl, price, discount)
    }

    private fun extractImageUrl(description: String): String {
        val pattern = Pattern.compile("<img src=\"(.*?)\"")
        val matcher = pattern.matcher(description)
        return if (matcher.find()) matcher.group(1) ?: "" else ""
    }

    private fun extractPriceAndDiscount(description: String): Pair<String, String> {
        // This is a simplified parser. A more robust implementation would be needed for production.
        val priceRegex = "Current price: (.*?)</br>".toRegex()
        val discountRegex = "Discount: (.*?)</br>".toRegex()

        val price = priceRegex.find(description)?.groups?.get(1)?.value ?: "N/A"
        val discount = discountRegex.find(description)?.groups?.get(1)?.value ?: ""

        return Pair(price, discount)
    }


    private fun updateUI(deals: List<Deal>) {
        dealsAdapter.updateDeals(deals)
    }

    private fun showError(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }
}