
package com.example.contract_service.controller;

import com.example.contract_service.producer.ContractProducer;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rabbitmq")
public class RabbitMQDemoController {

    private final ContractProducer contractProducer;

    public RabbitMQDemoController(ContractProducer contractProducer) {
        this.contractProducer = contractProducer;
    }

    // API gui String message
    @PostMapping("/send")
    public String sendMessage(@RequestBody String message) {

        contractProducer.sendMessage(message);

        return "Da gui message den RabbitMQ thanh cong!";
    }

    // API gui JSON message
    @PostMapping("/send-json")
    public String sendJsonMessage(@RequestBody Object data) {

        contractProducer.sendJsonMessage(data);

        return "Da gui JSON message den RabbitMQ thanh cong!";
    }
}
