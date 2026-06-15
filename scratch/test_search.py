import sys
import time
from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        print("--- Testing Empty Search Page ---")
        try:
            # Navigate to products search with zero results
            page.goto("http://localhost:3000/products?q=nonexistentproductname12345")
            page.wait_for_load_state("networkidle")
            
            # Check for empty state message
            message_locator = page.locator("text=We couldn't find any products matching")
            message_locator.wait_for(state="visible", timeout=5000)
            message_text = message_locator.inner_text().strip()
            print(f"Empty state message found: {message_text}")
            
            # Check for recommendations title
            title_locator = page.locator("text=You might like these other products")
            title_locator.wait_for(state="visible", timeout=5000)
            print("Recommendations title found!")
            
            # Count the recommended products shown (should be 4)
            product_cards = page.locator("article.group").all()
            print(f"Number of recommended product cards rendered: {len(product_cards)}")
            
            # Take a screenshot
            page.screenshot(path="scratch/empty_search_recommendations.png")
            
        except Exception as e:
            print(f"Error testing empty search page: {e}")
            page.screenshot(path="scratch/error_empty_search.png")
            
        browser.close()

if __name__ == "__main__":
    run()
