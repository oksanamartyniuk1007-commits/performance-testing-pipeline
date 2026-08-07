package simulations

import helpers.BaseHelpers._
import io.gatling.core.Predef._
import io.gatling.http.Predef._
import scala.concurrent.duration._

class ShopSimulation extends Simulation {

  val shopScenario = scenario("Shop User Journey")
    .during(duration.seconds) {

      exitBlockOnFail(
        group("01_Open_Application") {
          exec(openHome)
        }
      )
      .exec(thinkTime)

      .exitBlockOnFail(
        group("02_Tables_Tab") {
          exec(fetchTables)
        }
      )
      .exec(session => {
        val ids = session(ATTR_TABLE_ID_LIST).as[Seq[String]]
        session.set(ATTR_TABLE_ID, ids(random.nextInt(ids.length)))
      })
      .exec(thinkTime)

      .exitBlockOnFail(
        group("03_Add_Table_To_Cart") {
          exec(addToCart("POST Add Table to Cart", ATTR_TABLE_ID))
        }
      )
      .exec(thinkTime)

      .randomSwitch(
        50.0 -> exitBlockOnFail(
          group("04_Chairs_Flow") {
            exec(
              group("04a_Chairs_Tab") {
                exec(fetchChairs)
              }
            )
            .exec(session => {
              val ids = session(ATTR_CHAIR_ID_LIST).as[Seq[String]]
              session.set(ATTR_CHAIR_ID, ids(random.nextInt(ids.length)))
            })
            .exec(thinkTime)
            .exec(
              group("04b_Add_Chair_To_Cart") {
                exec(addToCart("POST Add Chair to Cart", ATTR_CHAIR_ID))
              }
            )
            .exec(thinkTime)
          }
        )
      )

      .randomSwitch(
        30.0 -> exitBlockOnFail(
          group("05_Open_Cart") {
            exec(openCart)
          }
        )
      )
      .exec(thinkTime)
    }

  setUp(
    shopScenario.inject(
      rampUsers(users).during(rampUp.seconds)
    )
  )
    .protocols(httpProtocol)
    .assertions(
      global.responseTime.max.lt(5000),
      global.successfulRequests.percent.gte(95)
    )
}
