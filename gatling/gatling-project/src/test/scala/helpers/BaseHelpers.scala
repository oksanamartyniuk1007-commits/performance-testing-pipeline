package helpers

import io.gatling.core.Predef._
import io.gatling.http.Predef._
import scala.concurrent.duration._
import scala.util.Random

object BaseHelpers {

  val baseUrl      : String = System.getProperty("baseUrl", "http://localhost")
  val users        : Int    = System.getProperty("users", "5").toInt
  val rampUp       : Int    = System.getProperty("rampUp", "30").toInt
  val duration     : Int    = System.getProperty("duration", "600").toInt
  val thinkTimeMin : Int    = System.getProperty("thinkTimeMin", "1").toInt
  val thinkTimeMax : Int    = System.getProperty("thinkTimeMax", "3").toInt

  val httpProtocol = http
    .baseUrl(baseUrl)
    .acceptHeader("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
    .acceptEncodingHeader("gzip, deflate")
    .acceptLanguageHeader("en-US,en;q=0.9")
    .userAgentHeader(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
      "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    )

  val URL_HOME         = "/"
  val URL_TABLES       = "/tables"
  val URL_CHAIRS       = "/chairs"
  val URL_CART         = "/cart"
  val URL_ADD_TO_CART  = "/wp-admin/admin-ajax.php"

  val ATTR_TABLE_ID_LIST = "tableIdList"
  val ATTR_TABLE_ID      = "tableId"
  val ATTR_CHAIR_ID_LIST = "chairIdList"
  val ATTR_CHAIR_ID      = "chairId"

  def thinkTime = pause(thinkTimeMin.seconds, thinkTimeMax.seconds)

  val random = new Random()

  val openHome = http("GET Home Page")
    .get(URL_HOME)
    .check(status.is(200))

  val fetchTables = http("GET Tables List")
    .get(URL_TABLES)
    .check(status.is(200))
    .check(regex("product-(\\d+)").findAll.saveAs(ATTR_TABLE_ID_LIST))

  val fetchChairs = http("GET Chairs List")
    .get(URL_CHAIRS)
    .check(status.is(200))
    .check(regex("product-(\\d+)").findAll.saveAs(ATTR_CHAIR_ID_LIST))

  val openCart = http("GET Cart")
    .get(URL_CART)
    .check(status.is(200))

  def addToCart(name: String, productIdAttr: String) =
    http(name)
      .post(URL_ADD_TO_CART)
      .formParam("action", "ic_add_to_cart")
      .formParam("add_cart_data", session =>
        s"current_product=${session(productIdAttr).as[String]}&cart_content=&current_quantity=1")
      .formParam("cart_widget", "0")
      .formParam("cart_container", "0")
      .check(status.is(200))
}
