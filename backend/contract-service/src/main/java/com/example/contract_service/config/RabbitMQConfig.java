
package com.example.contract_service.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String QUEUE_NAME = "contract.queue";
    public static final String EXCHANGE_NAME = "contract.exchange";
    public static final String ROUTING_KEY = "contract.routingkey";

    // Tao Queue
    @Bean
    public Queue contractQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    // Tao Direct Exchange
    @Bean
    public DirectExchange contractExchange() {
        return new DirectExchange(EXCHANGE_NAME);
    }

    // Ket noi Queue voi Exchange
    @Bean
    public Binding contractBinding(
            Queue contractQueue,
            DirectExchange contractExchange) {

        return BindingBuilder
                .bind(contractQueue)
                .to(contractExchange)
                .with(ROUTING_KEY);
    }

    // Chuyen doi message JSON
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    // Cau hinh RabbitTemplate cho Producer
    @Bean
    public RabbitTemplate rabbitTemplate(
            ConnectionFactory connectionFactory,
            MessageConverter messageConverter) {

        RabbitTemplate rabbitTemplate =
                new RabbitTemplate(connectionFactory);

        rabbitTemplate.setMessageConverter(messageConverter);

        return rabbitTemplate;
    }

    // Cau hinh Listener cho Consumer
    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory,
            MessageConverter messageConverter) {

        SimpleRabbitListenerContainerFactory factory =
                new SimpleRabbitListenerContainerFactory();

        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(messageConverter);

        return factory;
    }
}
