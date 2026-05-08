// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SimpleTest {
    string public message = "Hello World";
    
    function setMessage(string memory _message) public {
        message = _message;
    }
}
