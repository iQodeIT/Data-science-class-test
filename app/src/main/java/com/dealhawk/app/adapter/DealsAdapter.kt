package com.dealhawk.app.adapter

import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.dealhawk.app.databinding.DealItemBinding
import com.dealhawk.app.model.Deal

class DealsAdapter(private var deals: List<Deal>) : RecyclerView.Adapter<DealsAdapter.DealViewHolder>() {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): DealViewHolder {
        val binding = DealItemBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return DealViewHolder(binding)
    }

    override fun onBindViewHolder(holder: DealViewHolder, position: Int) {
        holder.bind(deals[position])
    }

    override fun getItemCount(): Int = deals.size

    fun updateDeals(newDeals: List<Deal>) {
        deals = newDeals
        notifyDataSetChanged()
    }

    inner class DealViewHolder(private val binding: DealItemBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(deal: Deal) {
            binding.productTitleTextView.text = deal.title
            binding.priceTextView.text = deal.price
            binding.discountTextView.text = deal.discount

            Glide.with(binding.root.context)
                .load(deal.imageUrl)
                .into(binding.productImageView)

            binding.viewDealButton.setOnClickListener {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(deal.link))
                binding.root.context.startActivity(intent)
            }

            binding.shareDealButton.setOnClickListener {
                val context = binding.root.context
                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, "Check out this deal!")
                    putExtra(Intent.EXTRA_TEXT, "${deal.title}\n${deal.link}")
                }
                context.startActivity(Intent.createChooser(shareIntent, "Share via"))
            }
        }
    }
}